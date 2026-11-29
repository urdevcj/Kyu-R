import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { useAuth } from "../../hooks/useAuth";

const DESKTOP_NAV_QUERY = "(min-width: 1280px)";

export default function AppShell({ children }) {
  const router = useRouter();
  const { loading, initialized } = useAuth();
  const isGameRoute = router.pathname === "/room/[roomId]/game";
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    if (typeof window !== "undefined" && window.matchMedia(DESKTOP_NAV_QUERY).matches) {
      setIsSidebarCollapsed((collapsed) => !collapsed);
      return;
    }

    setIsMobileSidebarOpen((open) => !open);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  useEffect(() => {
    closeMobileSidebar();
  }, [router.asPath, closeMobileSidebar]);

  useEffect(() => {
    if (!isMobileSidebarOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMobileSidebar();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSidebarOpen, closeMobileSidebar]);

  if (!initialized || loading) return <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]"><div role="status" aria-label="Loading" className="w-8 h-8 rounded-full border-2 border-[var(--color-brand)] border-t-transparent animate-spin" /></div>;
  if (isGameRoute) return <>{children}</>;

  return (
    <div className="kyu-app-shell min-h-screen bg-[var(--color-bg)]">
      {isMobileSidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          tabIndex={-1}
          className="fixed inset-0 z-[55] bg-black/40 backdrop-blur-[1px] xl:hidden"
          onClick={closeMobileSidebar}
        />
      )}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        isMobileOpen={isMobileSidebarOpen}
        onNavigate={closeMobileSidebar}
        onClose={closeMobileSidebar}
      />
      <div className={`kyu-app-content min-h-screen min-w-0 transition-[margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isSidebarCollapsed ? "xl:ml-[4.75rem]" : "xl:ml-[var(--sidebar-width)]"}`}>
        <TopBar
          onToggleSidebar={toggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
          isMobileSidebarOpen={isMobileSidebarOpen}
        />
        <main className="kyu-page-content w-full min-w-0 mx-auto px-[clamp(0.75rem,2.5vw,2.5rem)] py-[clamp(1.25rem,2vw,2rem)] pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}
