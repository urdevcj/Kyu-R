
import { useEffect } from "react";
import "../styles/globals.css";
import "../styles/tokens.css";
import "../styles/game.css";
import { useAuth } from "../hooks/useAuth";
import { useAdminSettings } from "../hooks/useAdminSettings";
import { useAdminStore, useAuthStore } from "../store";
import MainLayout from "../layouts/MainLayout";
import AuthLayout from "../layouts/AuthLayout";
import GameLayout from "../layouts/GameLayout";
import AdminLayout from "../layouts/AdminLayout";

const PassthroughLayout = ({ children }) => <>{children}</>;

const LAYOUT_MAP = {
  main: MainLayout,
  auth: AuthLayout,
  game: GameLayout,
  admin: AdminLayout,
  none: PassthroughLayout,
};

export default function App({ Component, pageProps }) {
  useAuth();

  const isAdmin = useAuthStore((state) => state.isAdmin());
  const settingsLoaded = useAdminStore((state) => state.settingsLoaded);
  const { fetchSettings } = useAdminSettings();

  useEffect(() => {
    if (isAdmin && !settingsLoaded) {
      fetchSettings();
    }
  }, [isAdmin, settingsLoaded, fetchSettings]);

  const layoutKey = Component.layout ?? "main";
  const Layout = LAYOUT_MAP[layoutKey] ?? LAYOUT_MAP.main;

  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}
