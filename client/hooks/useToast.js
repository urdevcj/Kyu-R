import { useUiStore } from "../store";

export function useToast() {
  const addToastToStore = useUiStore((state) => state.addToast);
  const removeToast = useUiStore((state) => state.removeToast);
  const clearToasts = useUiStore((state) => state.clearToasts);

  function addToast({ variant = "info", message, duration } = {}) {
    if (!message) return null;
    return addToastToStore(message, variant, duration);
  }

  return { addToast, removeToast, clearToasts };
}
