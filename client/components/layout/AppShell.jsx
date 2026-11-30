import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import ReplyNotificationToast from "../notifications/ReplyNotificationToast";
import { useAuth } from "../../hooks/useAuth";
import { useAuthStore } from "../../store";
import { getNotifications, markNotificationRead } from "../../services/notification.service";
import { connectSocket, on, off } from "../../services/socket.service";
import { cn } from "../../utils/cn";

const FOCUSABLE_SELECTOR = [
  'a[href]:not([tabindex="-1"])',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable]:not([contenteditable="false"])',
].join(", ");

const getVisibleFocusableElements = (container) =>
  Array.from(container?.querySelectorAll(FOCUSABLE_SELECTOR) ?? []).filter(
    (element) => !element.hasAttribute("hidden") && element.getClientRects().length > 0
  );

const DESKTOP_NAV_QUERY = "(min-width: 48rem)";

export default function AppShell({ children }) {
  const router = useRouter();
  const { loading, initialized } = useAuth();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [replyToasts, setReplyToasts] = useState([]);
  const knownNotificationIdsRef = useRef(null);
  const isNotificationsRoute = router.pathname === "/notifications";
  const isGameRoute = router.pathname === "/room/[roomId]/game";
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopNav, setIsDesktopNav] = useState(false);
  const [isRouteChanging, setIsRouteChanging] = useState(false);
  const sidebarRef = useRef(null);
  const menuButtonRef = useRef(null);
  const routeTransitionCountRef = useRef(0);
  const wasMobileSidebarOpenRef = useRef(false);
  const touchStartRef = useRef(null);

  const toggleSidebar = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia(DESKTOP_NAV_QUERY).matches) {
      setIsSidebarCollapsed((collapsed) => !collapsed);
      return;
    }

    setIsMobileSidebarOpen((open) => !open);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  const handleTouchStart = useCallback((event) => {
    if (isDesktopNav || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }

    const touch = event.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      sidebarOpen: isMobileSidebarOpen,
    };
  }, [isDesktopNav, isMobileSidebarOpen]);

  const handleTouchEnd = useCallback((event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || isDesktopNav || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    // Ignore vertical scrolling and short horizontal movements.
    if (Math.abs(deltaX) < 64 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;

    if (!start.sidebarOpen && deltaX > 0 && start.x <= 28) {
      setIsMobileSidebarOpen(true);
      return;
    }

    const sidebarWidth = sidebarRef.current?.getBoundingClientRect().width ?? 288;
    if (start.sidebarOpen && deltaX < 0 && start.x <= sidebarWidth + 8) {
      closeMobileSidebar();
    }
  }, [isDesktopNav, closeMobileSidebar]);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DESKTOP_NAV_QUERY);
    const syncViewport = () => {
      setIsDesktopNav(mediaQuery.matches);
      if (mediaQuery.matches) setIsMobileSidebarOpen(false);
    };

    syncViewport();
    mediaQuery.addEventListener("change", syncViewport);
    return () => mediaQuery.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    const handleRouteStart = () => {
      routeTransitionCountRef.current += 1;
      setIsRouteChanging(true);
    };
    const handleRouteEnd = () => {
      routeTransitionCountRef.current = Math.max(0, routeTransitionCountRef.current - 1);
      setIsRouteChanging(routeTransitionCountRef.current > 0);
    };

    router.events.on("routeChangeStart", handleRouteStart);
    router.events.on("routeChangeComplete", handleRouteEnd);
    router.events.on("routeChangeError", handleRouteEnd);

    return () => {
      router.events.off("routeChangeStart", handleRouteStart);
      router.events.off("routeChangeComplete", handleRouteEnd);
      router.events.off("routeChangeError", handleRouteEnd);
    };
  }, [router.events]);

  useEffect(() => {
    closeMobileSidebar();
  }, [router.asPath, closeMobileSidebar]);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadNotificationCount(0);
      setReplyToasts([]);
      knownNotificationIdsRef.current = null;
      return undefined;
    }

    let mounted = true;
    let subscribed = false;

    const refreshNotifications = async ({ showReplyToast = false } = {}) => {
      try {
        const result = await getNotifications();
        if (!mounted) return;

        setUnreadNotificationCount(Math.max(0, Number(result.unread?.total) || 0));
        const currentIds = new Set(result.notifications.map((item) => item.id));
        const previousIds = knownNotificationIdsRef.current;

        if (showReplyToast && previousIds && document.visibilityState === "visible") {
          const newReplies = result.notifications.filter(
            (item) => item.type === "reply" && !previousIds.has(item.id)
          );
          if (newReplies.length) {
            setReplyToasts((current) => [
              ...newReplies.slice(0, 2).map((item) => ({ ...item, toastKey: item.id })),
              ...current.filter((item) => !newReplies.some((next) => next.id === item.id)),
            ].slice(0, 3));
          }
        }

        knownNotificationIdsRef.current = currentIds;
      } catch (error) {
        console.warn("[notifications] Could not refresh notifications:", error?.message ?? error);
      }
    };

    const handleRealtimeChange = (payload) => {
      if (payload?.event === "INSERT") refreshNotifications({ showReplyToast: true });
      else refreshNotifications();
    };

    refreshNotifications().then(() => {
      if (!mounted) return;
      return connectSocket()
        .then(() => {
          if (!mounted || subscribed) return;
          on("notifications:changed", handleRealtimeChange);
          subscribed = true;
        })
        .catch((error) => {
          console.warn("[notifications] Realtime connection unavailable:", error?.message ?? error);
        });
    });

    const interval = window.setInterval(() => refreshNotifications(), 60000);
    const onFocus = () => refreshNotifications();
    window.addEventListener("focus", onFocus);

    return () => {
      mounted = false;
      if (subscribed) off("notifications:changed", handleRealtimeChange);
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [isAuthenticated]);

  const dismissReplyToast = useCallback((notificationId) => {
    setReplyToasts((current) => current.filter((item) => item.id !== notificationId));
  }, []);

  const openReplyToast = useCallback(async (notification) => {
    dismissReplyToast(notification.id);
    try {
      await markNotificationRead(notification.id);
    } catch (error) {
      console.warn("[notifications] Could not mark reply as read:", error?.message ?? error);
    }
    if (!notification.announcementId) {
      router.push("/notifications");
      return;
    }
    router.push({
      pathname: "/announcements",
      query: {
        announcementId: notification.announcementId,
        ...(notification.commentId ? { commentId: notification.commentId } : {}),
      },
    });
  }, [dismissReplyToast, router]);

  useEffect(() => {
    if (!isMobileSidebarOpen || isDesktopNav) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousRootOverscroll = document.documentElement.style.overscrollBehavior;
    const previousBodyOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
    document.body.style.overscrollBehavior = "none";

    const getFocusableElements = () => getVisibleFocusableElements(sidebarRef.current);
    const firstFocusable = sidebarRef.current?.querySelector("button:not([disabled])") ?? getFocusableElements()[0];
    firstFocusable?.focus();

    const handleFocusIn = (event) => {
      if (sidebarRef.current?.contains(event.target)) return;
      getFocusableElements()[0]?.focus();
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileSidebar();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusableElements();
      if (!focusable.length) {
        event.preventDefault();
        sidebarRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && (document.activeElement === first || !sidebarRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !sidebarRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overscrollBehavior = previousRootOverscroll;
      document.body.style.overscrollBehavior = previousBodyOverscroll;
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [isMobileSidebarOpen, isDesktopNav, closeMobileSidebar]);

  useEffect(() => {
    if (wasMobileSidebarOpenRef.current && !isMobileSidebarOpen && !isDesktopNav) {
      menuButtonRef.current?.focus();
    }
    wasMobileSidebarOpenRef.current = isMobileSidebarOpen;
  }, [isMobileSidebarOpen, isDesktopNav]);

  if (!initialized || loading) return <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)]"><div role="status" aria-label="Loading" className="h-9 w-9 animate-spin rounded-full border-[0.1875rem] border-[var(--color-brand-light)] border-t-[var(--color-brand)]" /></div>;
  if (isGameRoute) return <>{children}</>;

  return (
    <div
      className="kyu-app-shell min-h-screen bg-[var(--color-bg)]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {replyToasts.length > 0 && (
        <div
          aria-label="New replies"
          className="pointer-events-none fixed inset-x-0 top-0 z-[var(--z-toast)] flex flex-col items-center gap-3 px-3 pt-[calc(env(safe-area-inset-top,0)+0.75rem)] sm:left-auto sm:right-5 sm:inset-x-auto sm:w-[min(25rem,calc(100vw-2.5rem))] sm:items-stretch sm:pt-5"
        >
          {replyToasts.map((notification) => (
            <ReplyNotificationToast
              key={notification.id}
              notification={notification}
              onDismiss={dismissReplyToast}
              onOpen={openReplyToast}
            />
          ))}
        </div>
      )}

      {isRouteChanging && (
        <div
          className="fixed inset-x-0 top-0 z-[var(--z-toast)] h-0.5 overflow-hidden bg-[var(--color-brand-light)]"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          aria-label="Loading page"
        >
          <span className="block h-full w-full animate-pulse bg-[var(--color-brand)]" />
        </div>
      )}

      <button
        type="button"
        aria-label="Close navigation"
        aria-hidden={!isMobileSidebarOpen || isDesktopNav}
        tabIndex={-1}
        className={cn(
          "fixed inset-0 z-[var(--z-overlay)] bg-neutral-950/45 transition-opacity duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none md:hidden",
          isMobileSidebarOpen && !isDesktopNav
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        onClick={closeMobileSidebar}
      />
      {!isNotificationsRoute && <Sidebar
        sidebarRef={sidebarRef}
        isDesktopNav={isDesktopNav}
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        onNavigate={closeMobileSidebar}
        onClose={closeMobileSidebar}
        onToggleSidebar={toggleSidebar}
      />}
      <div
        inert={isMobileSidebarOpen && !isDesktopNav ? "" : undefined}
        className={cn(
          "kyu-app-content min-h-screen min-w-0 w-full transition-[margin,width] motion-reduce:transition-none",
          isNotificationsRoute ? "w-full" : (isSidebarCollapsed
            ? "md:ml-[4.75rem] md:w-[calc(100%-4.75rem)]"
            : "md:ml-[var(--sidebar-width)] md:w-[calc(100%-var(--sidebar-width))]")
        )}
      >
        {!isNotificationsRoute && <TopBar
          unreadCount={unreadNotificationCount}
          menuButtonRef={menuButtonRef}
          onToggleSidebar={toggleSidebar}
          isMobileSidebarOpen={isMobileSidebarOpen}
          isDesktopNav={isDesktopNav}
          isSidebarCollapsed={isSidebarCollapsed}
        />}
        <main className="kyu-page-content w-full min-w-0 mx-auto py-[clamp(1.25rem,2vw,2rem)] pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
