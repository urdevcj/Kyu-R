
import { useEffect } from "react";
import "../styles/globals.css";
import "../styles/tokens.css";
import "../styles/game.css";

import { useAuth } from "../hooks/useAuth";
import { useAdminStore, useAuthStore } from "../store";

import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import GameLayout from "../layouts/GameLayout";
import AdminLayout from "../layouts/AdminLayout";

const EmptyLayout = ({ children }) => children;

const LAYOUT_MAP = {
  main: MainLayout,
  auth: AuthLayout,
  game: GameLayout,
  admin: AdminLayout,
  none: EmptyLayout,
};

export default function App({ Component, pageProps }) {
  useAuth();

  const isAdmin = useAuthStore((state) => state.isAdmin);
  const settingsLoaded = useAdminStore((state) => state.settingsLoaded);
  const fetchSettings = useAdminStore((state) => state.fetchSettings);

  useEffect(() => {
    if (!isAdmin() || settingsLoaded) return;

    fetchSettings().catch((error) => {
      console.error("Failed to fetch admin settings:", error);
    });
  }, [isAdmin, settingsLoaded, fetchSettings]);

  const layoutKey = Component.layout ?? "main";
  const Layout = LAYOUT_MAP[layoutKey] ?? MainLayout;

  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}
