import { useRouter } from "next/router";
import Sidebar from "./Sidebar";
import BottomNav from "./BottomNav";
import TopBar from "./TopBar";
import { useAuth } from "../../hooks/useAuth";
import { useUiStore } from "../../store";
import ToastContainer from "../ui/Toast";

const GAME_ROUTES = ["/room/[roomId]/game"];

export default function AppShell({ children }) {
  const router = useRouter();
  const { loading, initialized } = useAuth();
  const toasts = useUiStore((state) => state.toasts);
  const removeToast = useUiStore((state) => state.removeToast);

  const isGameRoute = GAME_ROUTES.some((pattern) =>
    router.pathname.startsWith(pattern.replace("[roomId]", ""))
  );

  const toastItems = toasts.map((toast) => ({
    ...toast,
    variant: toast.type,
  }));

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
        <ToastContainer toasts={toastItems} onDismiss={removeToast} />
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

      <ToastContainer toasts={toastItems} onDismiss={removeToast} />
    </div>
  );
}
