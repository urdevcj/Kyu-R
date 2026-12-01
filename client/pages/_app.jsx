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
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import GameLayout from "../layouts/GameLayout";
import AdminLayout from "../layouts/AdminLayout";
import PageTransition from "../components/layout/PageTransition";
import { connectSocket, disconnectSocket } from "../services/socket.service";
import { useRoomNavigationGuard } from "../hooks/useRoomNavigationGuard";
import { startNavigationHistory } from "../utils/navigationHistory";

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
    "/aboutus": "About Us", "/auth/login": "Sign In", "/auth/register": "Create Account",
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
  useAuth();
  useRoomNavigationGuard();

  useEffect(() => startNavigationHistory(router), [router]);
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
      const resolvedAccent = window.getComputedStyle(root).getPropertyValue("--md-sys-color-primary").trim() || color;
      const themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta && themeColorMeta.getAttribute("content") !== resolvedAccent) {
        themeColorMeta.setAttribute("content", resolvedAccent);
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 380"><rect width="380" height="380" rx="80" fill="${resolvedAccent}"/><g fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153"/><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153" transform="rotate(90 190 190)"/><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153" transform="rotate(180 190 190)"/><path d="M190 82 C190 113 225 116 245 139 C266 163 251 196 222 202 C196 207 177 188 184 166 C188 153 202 147 214 153" transform="rotate(270 190 190)"/></g><g fill="#fff"><circle cx="190" cy="82" r="8"/><circle cx="298" cy="190" r="8"/><circle cx="190" cy="298" r="8"/><circle cx="82" cy="190" r="8"/></g></svg>`;
      const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      const iconLinks = document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]');
      if (!iconLinks.length) {
        const icon = document.createElement("link");
        icon.rel = "icon";
        document.head.appendChild(icon);
        iconLinks.forEach((link) => {
          link.type = "image/svg+xml";
          link.href = href;
        });
        icon.type = "image/svg+xml";
        icon.href = href;
      } else {
        iconLinks.forEach((link) => {
          link.type = "image/svg+xml";
          link.href = href;
        });
      }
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

  const isProfileRootRoute = /^\/profile\/?$/.test(router.pathname);
  const layoutKey = Component.layout ?? "main";
  const Layout = LAYOUT_MAP[layoutKey] ?? LAYOUT_MAP.main;

  return (
    <InteractionProvider>
      <>
        <Head titleTemplate="%s | Kyu-R" defaultTitle={defaultPageTitle}>
          <meta name="application-name" content="Kyu-R" />
        </Head>
        <Layout>
          <PageTransition layout={layoutKey} routeKey={router.asPath}>
            <Component {...pageProps} />
          </PageTransition>
        </Layout>
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
        <ConfirmModal />
        <DeploymentUpdateManager />
        <GlobalLoadingOverlay message={initialAppLoading && !isProfileRootRoute ? "Loading page…" : undefined} />
      </>
    </InteractionProvider>
  );
}
