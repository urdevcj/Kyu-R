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

const PassthroughLayout = ({ children }) => <>{children}</>;

const LAYOUT_MAP = { main: MainLayout, auth: AuthLayout, game: GameLayout, admin: AdminLayout, none: PassthroughLayout };

export default function App({ Component, pageProps }) {
  const router = useRouter();
  const [routeLoading, setRouteLoading] = useState(false);
  useAuth();
  useRoomNavigationGuard();
  const isAdmin = useAuthStore((state) => state.isAdmin());
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());
  const settingsLoaded = useAdminStore((state) => state.settingsLoaded);
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);
  const { fetchSettings } = useAdminSettings();
  const addToast = useUiStore((state) => state.addToast);

  useEffect(() => {
    const requiresFullScreenLoading = (url) => {
      const pathname = String(url ?? "").split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
      return (
        /^\/profile(?:\/|$)/.test(pathname) ||
        /^\/library\/[^/]+$/.test(pathname) ||
        /^\/room\/[^/]+\/(?:lobby|game|results)$/.test(pathname)
      );
    };

    const handleStart = (url) => {
      setRouteLoading(requiresFullScreenLoading(url));
    };
    const handleDone = () => setRouteLoading(false);

    router.events.on("routeChangeStart", handleStart);
    router.events.on("routeChangeComplete", handleDone);
    router.events.on("routeChangeError", handleDone);
    return () => {
      router.events.off("routeChangeStart", handleStart);
      router.events.off("routeChangeComplete", handleDone);
      router.events.off("routeChangeError", handleDone);
    };
  }, [router]);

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
  const Layout = LAYOUT_MAP[layoutKey] ?? LAYOUT_MAP.main;

  if (routeLoading) {
    return <GlobalLoadingOverlay message="Loading page…" />;
  }

  return <InteractionProvider>
    <>
    <Layout>
      <PageTransition layout={layoutKey} routeKey={router.asPath}>
        <Component {...pageProps} />
      </PageTransition>
    </Layout>
    <ToastContainer toasts={toasts} onDismiss={removeToast} />
    <ConfirmModal />
    <GlobalLoadingOverlay />
    </>
  </InteractionProvider>;
}
