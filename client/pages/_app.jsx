import { useEffect, useState } from "react";
import { useRouter } from "next/router";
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
import ConfirmModal from "../components/modals/ConfirmModal";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import GameLayout from "../layouts/GameLayout";
import AdminLayout from "../layouts/AdminLayout";
import PageTransition from "../components/layout/PageTransition";
import { connectSocket, disconnectSocket } from "../services/socket.service";
import { useRoomNavigationGuard } from "../hooks/useRoomNavigationGuard";
import {
  getActiveApiRequestCount,
  subscribeToApiRequests,
} from "../services/apiRequestTracker";

const PassthroughLayout = ({ children }) => <>{children}</>;

const LAYOUT_MAP = { main: MainLayout, auth: AuthLayout, game: GameLayout, admin: AdminLayout, none: PassthroughLayout };
const PAGE_READY_QUIET_MS = 500;

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const [routeLoading, setRouteLoading] = useState(true);
  const [routeReady, setRouteReady] = useState(false);
  const [activeApiRequests, setActiveApiRequests] = useState(() => getActiveApiRequestCount());
  useAuth();
  useRoomNavigationGuard();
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

      const color = palettes[colorTheme][dark ? "dark" : "light"];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="${color}"/><path d="M20 7.5v13M12.4 12.4a11 11 0 1 0 15.2 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      let icon = document.querySelector('link[rel="icon"]');
      if (!icon) {
        icon = document.createElement("link");
        icon.rel = "icon";
        document.head.appendChild(icon);
      }
      icon.type = "image/svg+xml";
      icon.href = href;
    };

    applySavedAppearance();
    const observer = new MutationObserver(applySavedAppearance);
    observer.observe(root, { attributes: true, attributeFilter: ["class", "data-color-theme"] });
    systemDark?.addEventListener?.("change", applySavedAppearance);
    return () => {
      observer.disconnect();
      systemDark?.removeEventListener?.("change", applySavedAppearance);
    };
  }, []);

  useEffect(() => {
    const syncActiveRequests = () => setActiveApiRequests(getActiveApiRequestCount());
    const unsubscribe = subscribeToApiRequests(syncActiveRequests);
    syncActiveRequests();
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleStart = () => {
      setRouteLoading(true);
      setRouteReady(false);
    };
    const handleDone = () => setRouteReady(true);

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleDone);
    router.events.on("routeChangeError", handleDone);

    if (router.isReady) setRouteReady(true);

    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleDone);
      router.events.off("routeChangeError", handleDone);
    };
  }, [router]);

  useEffect(() => {
    if (!routeLoading || !routeReady || !authInitialized || activeApiRequests > 0) return undefined;

    const timeout = window.setTimeout(() => {
      if (getActiveApiRequestCount() === 0) setRouteLoading(false);
    }, PAGE_READY_QUIET_MS);

    return () => window.clearTimeout(timeout);
  }, [routeLoading, routeReady, authInitialized, activeApiRequests]);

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

  const isProfileRootRoute = /^\\/profile\\/?$/.test(router.pathname);
  const layoutKey = Component.layout ?? "main";
  const Layout = LAYOUT_MAP[layoutKey] ?? LAYOUT_MAP.main;

  return (
    <InteractionProvider>
      <>
        <Layout>
          <PageTransition layout={layoutKey} routeKey={router.asPath}>
            <Component {...pageProps} />
          </PageTransition>
        </Layout>
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
        <ConfirmModal />
        <GlobalLoadingOverlay message={routeLoading && !isProfileRootRoute ? "Loading page…" : undefined} />
      </>
    </InteractionProvider>
  );
}
