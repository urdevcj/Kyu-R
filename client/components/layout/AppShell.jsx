import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { useAuth } from "../../hooks/useAuth";
import { useAuthStore } from "../../store";
import { getNotifications } from "../../services/notification.service";
import { on, off } from "../../services/socket.service";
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

const setSidebarVisualProgress = (shell, progress, width) => {
  const boundedProgress = Math.max(0, Math.min(1, progress));
  const offset = -width - 8 + boundedProgress * (width + 8);
  shell.style.setProperty("--kyu-sidebar-progress", String(boundedProgress));
  shell.style.setProperty("--kyu-sidebar-offset", offset + "px");
  shell.style.setProperty("--kyu-sidebar-backdrop-opacity", String(boundedProgress * 0.46));
  shell.style.setProperty("--kyu-content-shift", boundedProgress * 14 + "px");
  shell.style.setProperty("--kyu-content-radius", boundedProgress * 24 + "px");
};
export default function AppShell({ children }) {
  const router = useRouter();
  const { loading, initialized } = useAuth();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const isNotificationsRoute = router.pathname === "/notifications";
  const hasAnnouncementDeepLink = router.pathname === "/announcements" && Boolean(router.query.announcementId);
  const isAnnouncementDiscussionRoute = router.pathname === "/announcements/[announcementId]/discussion" && Boolean(router.query.announcementId);
  const isGameRoute = router.pathname === "/room/[roomId]/game";
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopNav, setIsDesktopNav] = useState(false);
  const [isRouteChanging, setIsRouteChanging] = useState(false);
  const sidebarRef = useRef(null);
  const menuButtonRef = useRef(null);
  const routeTransitionCountRef = useRef(0);
  const wasMobileSidebarOpenRef = useRef(false);
  const appShellRef = useRef(null);
  const gestureRef = useRef(null);

  const toggleSidebar = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia(DESKTOP_NAV_QUERY).matches) return;
    setIsMobileSidebarOpen((open) => !open);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  const handlePointerDown = useCallback((event) => {
    if (isDesktopNav || isNotificationsRoute || event.pointerType !== "touch" || event.isPrimary === false) return;
    const sidebarWidth = sidebarRef.current?.getBoundingClientRect().width ?? 304;
    const startedInsideSidebar = sidebarRef.current?.contains(event.target);
    if (isMobileSidebarOpen ? !startedInsideSidebar : event.clientX > 24) return;

    gestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocityX: 0,
      width: sidebarWidth,
      startProgress: isMobileSidebarOpen ? 1 : 0,
      horizontal: false,
    };
    const shell = appShellRef.current;
    if (!shell) return;

    const handleMove = (moveEvent) => {
      const gesture = gestureRef.current;
      if (!gesture || moveEvent.pointerId !== gesture.pointerId) return;
      const deltaX = moveEvent.clientX - gesture.startX;
      const deltaY = moveEvent.clientY - gesture.startY;

      if (!gesture.horizontal) {
        if (Math.abs(deltaX) < 7 && Math.abs(deltaY) < 7) return;
        if (Math.abs(deltaY) > Math.abs(deltaX) * 1.15) {
          gestureRef.current = null;
          cleanup();
          return;
        }
        if (Math.abs(deltaX) < Math.abs(deltaY) * 1.15) return;
        gesture.horizontal = true;
        shell.dataset.dragging = "true";
      }

      if (moveEvent.cancelable) moveEvent.preventDefault();
      const now = performance.now();
      const elapsed = Math.max(1, now - gesture.lastTime);
      gesture.velocityX = (moveEvent.clientX - gesture.lastX) / elapsed;
      gesture.lastX = moveEvent.clientX;
      gesture.lastTime = now;

      const progress = Math.max(0, Math.min(1, gesture.startProgress + deltaX / gesture.width));
      setSidebarVisualProgress(shell, progress, gesture.width);
    };

    const cleanup = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleEnd);
      window.removeEventListener("pointercancel", handleCancel);
    };
    const settle = (progress) => {
      shell.removeAttribute("data-dragging");
      gestureRef.current = null;
      setIsMobileSidebarOpen(progress >= 0.5);
    };
    const handleEnd = (endEvent) => {
      const gesture = gestureRef.current;
      if (!gesture || endEvent.pointerId !== gesture.pointerId) return cleanup();
      const deltaX = endEvent.clientX - gesture.startX;
      const progress = Math.max(0, Math.min(1, gesture.startProgress + deltaX / gesture.width));
      const shouldOpen = gesture.velocityX > 0.45
        ? true
        : gesture.velocityX < -0.45
          ? false
          : progress >= 0.42;
      cleanup();
      if (gesture.horizontal) settle(shouldOpen ? 1 : 0);
      else gestureRef.current = null;
    };
    const handleCancel = (cancelEvent) => {
      const gesture = gestureRef.current;
      if (!gesture || cancelEvent.pointerId !== gesture.pointerId) return cleanup();
      cleanup();
      if (gesture.horizontal) settle(Number.parseFloat(shell.style.getPropertyValue("--kyu-sidebar-progress")) >= 0.5 ? 1 : 0);
      else gestureRef.current = null;
    };

    window.addEventListener("pointermove", handleMove, { passive: false });
    window.addEventListener("pointerup", handleEnd);
    window.addEventListener("pointercancel", handleCancel);
  }, [isDesktopNav, isMobileSidebarOpen, isNotificationsRoute]);

  useEffect(() => {
    const shell = appShellRef.current;
    if (!shell) return;
    const progress = isMobileSidebarOpen && !isDesktopNav ? 1 : 0;
    const width = sidebarRef.current?.getBoundingClientRect().width ?? Math.min(304, window.innerWidth - 16);
    setSidebarVisualProgress(shell, progress, width);
  }, [isMobileSidebarOpen, isDesktopNav]);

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
      return undefined;
    }
    let mounted = true;
    const refreshUnreadCount = async () => {
      try {
        const result = await getNotifications();
        if (mounted) setUnreadNotificationCount(Math.max(0, Number(result.unread?.total) || 0));
      } catch (error) {
        console.warn("[notifications] Could not refresh unread count:", error?.message ?? error);
      }
    };
    const handleRealtimeChange = () => refreshUnreadCount();
    refreshUnreadCount();
    on("notifications:changed", handleRealtimeChange);
    const interval = window.setInterval(refreshUnreadCount, 60000);
    window.addEventListener("focus", refreshUnreadCount);
    return () => {
      mounted = false;
      off("notifications:changed", handleRealtimeChange);
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshUnreadCount);
    };
  }, [isAuthenticated]);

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
  if (isGameRoute || isAnnouncementDiscussionRoute) return <div className="min-h-[100dvh] w-full bg-[var(--color-bg)]">{children}</div>;

  return (
    <div
      ref={appShellRef}
      className="kyu-app-shell min-h-screen bg-[var(--color-bg)]"
      onPointerDown={handlePointerDown}
    >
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

      {!isNotificationsRoute && !isMobileSidebarOpen && !isDesktopNav && (
        <div className="kyu-sidebar-edge-zone md:hidden" aria-hidden="true" />
      )}
      <button
        type="button"
        aria-label="Close navigation"
        aria-hidden={!isMobileSidebarOpen || isDesktopNav}
        tabIndex={-1}
        className={cn(
          "kyu-sidebar-backdrop fixed inset-0 z-[var(--z-overlay)] bg-neutral-950/45 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hidden",
          isMobileSidebarOpen && !isDesktopNav
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        )}
        onClick={closeMobileSidebar}
      />
      {!isNotificationsRoute && <Sidebar
        sidebarRef={sidebarRef}
        isDesktopNav={isDesktopNav}
        isMobileOpen={isMobileSidebarOpen}
        onNavigate={closeMobileSidebar}
        onClose={closeMobileSidebar}
      />}
      <div
        inert={isMobileSidebarOpen && !isDesktopNav ? "" : undefined}
        className={cn(
          "kyu-app-content min-h-screen min-w-0 w-full transition-[margin,width] motion-reduce:transition-none",
          isNotificationsRoute ? "w-full" : "md:ml-[var(--sidebar-width)] md:w-[calc(100%-var(--sidebar-width))]"
        )}
      >
        {!isNotificationsRoute && !hasAnnouncementDeepLink && <TopBar
          unreadCount={unreadNotificationCount}
          menuButtonRef={menuButtonRef}
          onToggleSidebar={toggleSidebar}
          isMobileSidebarOpen={isMobileSidebarOpen}
          isDesktopNav={isDesktopNav}
        />}
        <main className="kyu-page-content w-full min-w-0 mx-auto py-[clamp(1.25rem,2vw,2rem)] pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
