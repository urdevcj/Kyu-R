import AppShell from "../components/layout/AppShell";
import { useRoleGuard } from "../hooks/useRoleGuard";

export default function MainLayout({ children }) {
  const { isReady } = useRoleGuard();

  if (!isReady) return null;

  return <AppShell>{children}</AppShell>;
}