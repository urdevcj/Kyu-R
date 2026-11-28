import { useEffect } from "react";
import { useRouter } from "next/router";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import TopBar from "./TopBar";
import { useAuthStore } from "../../store";
import { ToastItem as Toast } from "../ui/Toast";
import { useUiStore } from "../../store";

const GAME_ROUTES = ["/room/[roomId]/game"];

export default function AppShell({ children }) {
  const router = useRouter();
  const loading = useAuthStore((state) => state.loading);
  const initialized = useAuthStore((state) => state.initialized);
  const { toasts, removeToast } = useUiStore();

  const isGameRoute = GAME_ROUTES.some((pattern) =>
    router.pathname.startsWith(pattern.replace("[roomId]", ""))
  );

  if (!initialized || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
        <div className="w-8 h-8 rounded-full border-2 border-[var(--color-brand)] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (isGameRoute) {
    return (
      <>
        {children}
        <ToastContainer toasts={toasts} onRemove={removeToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex">
      <Sidebar />

      <div className="flex-1 flex flex-col lg:ml-[var(--sidebar-width)]">
        <TopBar />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-screen-2xl w-full mx-auto pb-[calc(var(--nav-height)+1.5rem)] lg:pb-6">
          {children}
        </main>
      </div>

      <BottomNav />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-6 right-4 sm:right-6 z-[var(--z-toast)] flex flex-col gap-2 items-end"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          variant={toast.variant ?? toast.type ?? "info"}
          onDismiss={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
}