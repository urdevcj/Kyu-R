import { useUiStore } from "../store";

export function useToast() {
  const { toast, removeToast, clearToasts } = useUiStore();

  return { toast, removeToast, clearToasts };
}