import { useRouter } from "next/router";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import TopBar from "./TopBar";
import { useAuth } from "../../hooks/useAuth";

export default function AppShell({ children }) {
  const router = useRouter();
  const { loading, initialized } = useAuth();

  // Match the actual Next.js dynamic route pattern. Keep game screens immersive.
  const isGameRoute = router.pathname === "/room/[roomId]/game";

  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
        <div
          role="status"
          aria-label="Loading"
          className="w-8 h-8 rounded-full border-2 border-[var(--color-brand)] border-t-transparent animate-spin"
        />
      </div>
    );
  }

  if (isGameRoute) return <>{children}</>;

  return (
    <div className="kyu-app-shell min-h-screen bg-[var(--color-bg)]">
      <Sidebar />
      <div className="kyu-app-content min-h-screen min-w-0 lg:ml-[var(--sidebar-width)]">
        <TopBar />
        <main className="kyu-page-content w-full min-w-0 mx-auto px-4 py-5 sm:px-6 sm:py-7 xl:px-8 2xl:px-10 pb-[calc(var(--nav-height)+env(safe-area-inset-bottom)+1.5rem)] lg:pb-8">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
