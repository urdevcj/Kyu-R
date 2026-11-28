import { useEffect } from "react";
import { useRouter } from "next/router";
import "../styles/globals.css";
import "../styles/tokens.css";
import "../styles/game.css";
import { useAuth } from "../hooks/useAuth";
import { useAdminStore, useAuthStore } from "../store";

const LAYOUT_MAP = {
  main:  require("../layouts/MainLayout").default,
  auth:  require("../layouts/AuthLayout").default,
  game:  require("../layouts/GameLayout").default,
  admin: require("../layouts/AdminLayout").default,
  none:  ({ children }) => <>{children}</>,
};

export default function App({ Component, pageProps }) {
  useAuth();

  const { isAdmin } = useAuthStore();
  const { settingsLoaded, fetchSettings } = useAdminStore();

  useEffect(() => {
    if (isAdmin() && !settingsLoaded) {
      fetchSettings().catch(() => {});
    }
  }, [isAdmin()]);

  const layoutKey = Component.layout ?? "main";
  const Layout = LAYOUT_MAP[layoutKey] ?? LAYOUT_MAP.main;

  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}