import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import "../styles/globals.css";
import "../styles/tokens.css";
import "../styles/game.css";
import "../styles/interaction.css";
import { useAuth } from "../hooks/useAuth";
import { useAdminSettings } from "../hooks/useAdminSettings";
import { useAdminStore, useAuthStore, useUiStore } from "../store";
import ToastContainer from "../components/ui/Toast";
import { InteractionProvider } from "../components/ui/InteractionProvider";
import GlobalLoadingOverlay from "../components/layout/GlobalLoadingOverlay";
import DeploymentUpdateManager from "../components/layout/DeploymentUpdateManager";
import ConfirmModal from "../components/modals/ConfirmModal";
import QuickJoinModal from "../components/modals/QuickJoinModal";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import GameLayout from "../layouts/GameLayout";
import AdminLayout from "../layouts/AdminLayout";
import PageTransition from "../components/layout/PageTransition";
import { connectSocket, disconnectSocket } from "../services/socket.service";
import { useRoomNavigationGuard } from "../hooks/useRoomNavigationGuard";
import { startNavigationHistory } from "../utils/navigationHistory";
import { applyFontFamily, normalizeFontFamily } from "../utils/appearanceFonts";

const PassthroughLayout = ({ children }) => <>{children}</>;

const LAYOUT_MAP = { main: MainLayout, auth: AuthLayout, game: GameLayout, admin: AdminLayout, none: PassthroughLayout };
const INITIAL_READY_QUIET_MS = 250;

function getRouteTitle(pathname) {
  const route = String(pathname || "/").split("?")[0].split("#")[0];
  if (route === "/") return "Home";
  const knownTitles = {
    "/dashboard": "Dashboard", "/announcements": "Announcements", "/notifications": "Notifications",
    "/library": "Library", "/create": "Create Quiz", "/profile": "Profile",
    "/profile/settings": "Settings", "/profile/history": "History", "/profile/saved": "Saved Items",
    "/leaderboard": "Leaderboard", "/performance": "Performance", "/admin": "Admin",
    "/about-qr": "About Kyu-R", "/auth/login": "Sign In", "/auth/register": "Create Account",
    "/auth/forgot-password": "Forgot Password",
  };
  if (knownTitles[route]) return knownTitles[route];
  const segments = route.split("/").filter(Boolean).filter((segment) => !/^\[[^\]]+\]$/.test(segment));
  const lastSegment = segments[segments.length - 1] || "Home";
  return lastSegment.replace(/[-_]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const defaultPageTitle = `${getRouteTitle(router.pathname)} | Kyu-R`;
  const [initialAppLoading, setInitialAppLoading] = useState(true);
  const [initialRouteReady, setInitialRouteReady] = useState(false);
  const [forceFullScreenEnabled, setForceFullScreenEnabled] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  useAuth();
  useRoomNavigationGuard();

  useEffect(() => startNavigationHistory(router), [router]);

  useEffect(() => {
    const storageKey = "kyu-r:appearance:v1";
    const syncPreference = () => {
      try {
        const preferences = JSON.parse(window.localStorage.getItem(storageKey) || "{}") || {};
        const fullScreenAvailable = Boolean(
          document.fullscreenEnabled &&
          typeof document.documentElement.requestFullscreen === "function"
        );
        setForceFullScreenEnabled(fullScreenAvailable && Boolean(preferences.forceFullScreen));
      } catch {
        setForceFullScreenEnabled(false);
      }
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    let restoreListenersAttached = false;
    const restoreFullScreen = () => {
      if (document.fullscreenElement) return;
      const request = document.documentElement.requestFullscreen;
      if (typeof request !== "function" || !document.fullscreenEnabled) return;
      request.call(document.documentElement).then(() => {
        removeRestoreListeners();
      }).catch(() => {
        // Keep listening: some browsers require a later, explicit user gesture.
      });
    };
    const removeRestoreListeners = () => {
      if (!restoreListenersAttached) return;
      restoreListenersAttached = false;
      window.removeEventListener("pointerdown", restoreFullScreen);
      window.removeEventListener("keydown", restoreFullScreen);
      window.removeEventListener("touchend", restoreFullScreen);
    };
    const syncRestoreListeners = () => {
      let enabled = false;
      try {
        enabled = Boolean(JSON.parse(window.localStorage.getItem(storageKey) || "{}")?.forceFullScreen);
      } catch {}
      if (enabled && !document.fullscreenElement && !restoreListenersAttached) {
        restoreListenersAttached = true;
        window.addEventListener("pointerdown", restoreFullScreen);
        window.addEventListener("keydown", restoreFullScreen);
        window.addEventListener("touchend", restoreFullScreen);
      } else if ((!enabled || document.fullscreenElement) && restoreListenersAttached) {
        removeRestoreListeners();
      }
    };
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      syncRestoreListeners();
    };
    const handleStorage = (event) => {
      if (!event.key || event.key === storageKey) {
        syncPreference();
        syncRestoreListeners();
      }
    };

    syncPreference();
    syncRestoreListeners();
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    window.addEventListener("storage", handleStorage);
    return () => {
      removeRestoreListeners();
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);


  const isAdmin = useAuthStore((state) => state.isAdmin());
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());
  const authInitialized = useAuthStore((state) => state.initialized);
  const settingsLoaded = useAdminStore((state) => state.settingsLoaded);
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);
  const { fetchSettings } = useAdminSettings();
  const addToast = useUiStore((state) => state.addToast);

  useEffect(() => {
    const root = document.documentElement;
    const storageKey = "kyu-r:appearance:v1";
    const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)");
    const palettes = {
      default: { light: "#9d1b81", dark: "#f2b8e5" },
      violet: { light: "#6750a4", dark: "#cfbdff" },
      blue: { light: "#3565b8", dark: "#adc7ff" },
      teal: { light: "#006a60", dark: "#80d5c9" },
      green: { light: "#496b2d", dark: "#aed18f" },
      orange: { light: "#925000", dark: "#ffb979" },
    };

    const applySavedAppearance = () => {
      let preferences = {};
      try {
        preferences = JSON.parse(window.localStorage.getItem(storageKey) || "{}") || {};
      } catch {}

      const colorTheme = Object.prototype.hasOwnProperty.call(palettes, preferences.colorTheme)
        ? preferences.colorTheme
        : "default";
      const dark = preferences.theme === "dark"
        || (preferences.theme !== "light" && Boolean(systemDark?.matches));

      if (root.classList.contains("dark") !== dark) root.classList.toggle("dark", dark);
      if (root.dataset.colorTheme !== colorTheme) root.dataset.colorTheme = colorTheme;
      const reducedMotion = preferences.reducedMotion ? "true" : "false";
      if (root.dataset.reducedMotion !== reducedMotion) root.dataset.reducedMotion = reducedMotion;
      applyFontFamily(normalizeFontFamily(preferences.fontFamily), preferences.fontMode);

      const color = palettes[colorTheme][dark ? "dark" : "light"];
      const resolvedAccent = window.getComputedStyle(root).getPropertyValue("--md-sys-color-primary").trim() || color;
      const themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta && themeColorMeta.getAttribute("content") !== resolvedAccent) {
        themeColorMeta.setAttribute("content", resolvedAccent);
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 380"><rect width="380" height="380" rx="80" fill="${resolvedAccent}"/><g fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153"/><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153" transform="rotate(90 190 190)"/><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153" transform="rotate(180 190 190)"/><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153" transform="rotate(270 190 190)"/></g><g fill="#fff"><circle cx="190" cy="82" r="8"/><circle cx="298" cy="190" r="8"/><circle cx="190" cy="298" r="8"/><circle cx="82" cy="190" r="8"/></g></svg>`;
      const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      let icon = document.querySelector('link[rel~="icon"]');
      if (!icon) {
        icon = document.createElement("link");
        icon.rel = "icon";
        document.head.appendChild(icon);
      }
      icon.type = "image/svg+xml";
      if (icon.href !== href) icon.href = href;
    };

    applySavedAppearance();
    const observer = new MutationObserver(applySavedAppearance);
    observer.observe(root, { attributes: true, attributeFilter: ["class", "data-color-theme"] });
    const handleStorageChange = (event) => {
      if (!event.key || event.key === storageKey) applySavedAppearance();
    };
    systemDark?.addEventListener?.("change", applySavedAppearance);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      observer.disconnect();
      systemDark?.removeEventListener?.("change", applySavedAppearance);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  useEffect(() => {
    const markInitialRouteReady = () => setInitialRouteReady(true);

    router.events.on("routeChangeComplete", markInitialRouteReady);
    router.events.on("routeChangeError", markInitialRouteReady);

    if (router.isReady) markInitialRouteReady();

    return () => {
      router.events.off("routeChangeComplete", markInitialRouteReady);
      router.events.off("routeChangeError", markInitialRouteReady);
    };
  }, [router]);

  useEffect(() => {
    if (!initialAppLoading || !initialRouteReady || !authInitialized) return undefined;

    const timeout = window.setTimeout(() => {
      setInitialAppLoading(false);
    }, INITIAL_READY_QUIET_MS);

    return () => window.clearTimeout(timeout);
  }, [initialAppLoading, initialRouteReady, authInitialized]);

  useEffect(() => {
    const handleAccountTermination = (event) => {
      addToast(event.detail?.message ?? "Your account is no longer available. Please sign in again.", "error", 7000);
      router.replace("/auth/login");
    };
    window.addEventListener("kyu-r:account-terminated", handleAccountTermination);
    return () => window.removeEventListener("kyu-r:account-terminated", handleAccountTermination);
  }, [addToast, router]);

  useEffect(() => {
    if (!isAuthenticated) {
      disconnectSocket();
      return;
    }
    let active = true;
    connectSocket().catch((error) => {
      if (active) console.error("Socket connection failed:", error?.message ?? error);
    });
    return () => { active = false; };
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAdmin && !settingsLoaded) fetchSettings();
  }, [isAdmin, settingsLoaded, fetchSettings]);


  const layoutKey = Component.layout ?? "main";

  useEffect(() => {
    if (layoutKey === "game") return undefined;

    let startY = 0;
    let startX = 0;
    let pullDistance = 0;
    let tracking = false;
    let refreshing = false;
    let refreshTimer = null;

    const isScrollableContent = (target) => {
      let element = target instanceof Element ? target : target?.parentElement;
      while (element && element !== document.body && element !== document.documentElement) {
        const style = window.getComputedStyle(element);
        if (/(auto|scroll|overlay)/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 1 && element.scrollTop > 0) return true;
        element = element.parentElement;
      }
      return false;
    };

    const resetPullState = () => {
      tracking = false;
      pullDistance = 0;
      delete document.documentElement.dataset.pullRefreshing;
      document.documentElement.style.removeProperty("--kyu-pull-refresh-progress");
    };

    const handleTouchStart = (event) => {
      if (refreshing || event.touches.length !== 1 || window.scrollY > 1) {
        tracking = false;
        return;
      }
      const target = event.target;
      if (target?.closest?.('input, textarea, select, [contenteditable="true"], [data-no-pull-refresh]') || isScrollableContent(target)) {
        tracking = false;
        return;
      }
      startY = event.touches[0].clientY;
      startX = event.touches[0].clientX;
      pullDistance = 0;
      tracking = true;
    };

    const handleTouchMove = (event) => {
      if (!tracking || refreshing || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const deltaY = touch.clientY - startY;
      const deltaX = Math.abs(touch.clientX - startX);
      if (deltaY < 0 || deltaX > Math.max(12, deltaY * 0.8) || window.scrollY > 1) {
        tracking = false;
        return;
      }
      pullDistance = Math.min(deltaY, 110);
      if (pullDistance >= 12) {
        const root = document.documentElement;
        root.style.setProperty("--kyu-pull-refresh-progress", String(Math.min(pullDistance / 82, 1)));
        root.dataset.pullRefreshing = pullDistance >= 82 ? "ready" : "pulling";
      }
    };

    const handleTouchEnd = () => {
      if (!tracking) return;
      const shouldRefresh = pullDistance >= 82 && !refreshing;
      tracking = false;
      pullDistance = 0;
      document.documentElement.style.removeProperty("--kyu-pull-refresh-progress");
      if (!shouldRefresh) {
        delete document.documentElement.dataset.pullRefreshing;
        return;
      }

      refreshing = true;
      const root = document.documentElement;
      root.dataset.pullRefreshing = "refreshing";

      // Keep the refresh feedback visible briefly, then let it slide away
      // before performing a full document reload.
      refreshTimer = window.setTimeout(() => {
        delete root.dataset.pullRefreshing;
        refreshTimer = window.setTimeout(() => {
          window.location.reload();
        }, 450);
      }, 1200);
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", resetPullState, { passive: true });
    return () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      resetPullState();
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", resetPullState);
    };
  }, [layoutKey, router]);

  const isProfileRootRoute = /^\/profile\/?$/.test(router.pathname);
  const transitionRouteKey = `${router.pathname}:${router.asPath.split(/[?#]/)[0]}`;
  const Layout = LAYOUT_MAP[layoutKey] ?? LAYOUT_MAP.main;

  return (
    <InteractionProvider>
      <>
        <Head titleTemplate="%s | Kyu-R" defaultTitle={defaultPageTitle}>
          <meta name="application-name" content="Kyu-R" />
        </Head>
        <Layout>
          <PageTransition layout={layoutKey} routeKey={transitionRouteKey}>
            <Component {...pageProps} />
          </PageTransition>
        </Layout>
        {layoutKey !== "game" && <div className="kyu-pull-refresh-indicator" role="status" aria-live="polite"><span className="kyu-pull-refresh-spinner" /> <span className="kyu-pull-refresh-label" aria-hidden="true" /></div>}
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
        <ConfirmModal />
        <QuickJoinModal />
        <DeploymentUpdateManager />
        <GlobalLoadingOverlay message={initialAppLoading && !isProfileRootRoute ? "Loading page…" : undefined} />
      </>
    </InteractionProvider>
  );
}
