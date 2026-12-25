import { create } from "zustand";

let toastId = 0;

const useUiStore = create((set, get) => ({
  toasts: [],
  modal: null,
  modalProps: {},
  loading: {},
  globalLoading: null,

  addToast: (message, type = "info", duration, options = {}) => {
    if (!message) return null;
    const id = ++toastId;
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          id,
          message,
          type,
          duration,
          title: options.title,
          action: options.action,
        },
      ],
    }));
    return id;
  },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
  clearToasts: () => set({ toasts: [] }),
  toast: {
    info: (message, duration, options) => useUiStore.getState().addToast(message, "info", duration, options),
    success: (message, duration, options) => useUiStore.getState().addToast(message, "success", duration, options),
    error: (message, duration, options) => useUiStore.getState().addToast(message, "error", duration, options),
    warning: (message, duration, options) => useUiStore.getState().addToast(message, "warning", duration, options),
  },
  openModal: (modal, props = {}) => set({ modal, modalProps: props }),
  closeModal: () => set({ modal: null, modalProps: {} }),
  setLoading: (key, value) => set((state) => ({ loading: { ...state.loading, [key]: value } })),
  isLoading: (key) => !!get().loading[key],
  clearLoading: () => set({ loading: {} }),
  setGlobalLoading: (message = "Please wait…") => set({ globalLoading: { message } }),
  clearGlobalLoading: () => set({ globalLoading: null }),
}));

export default useUiStore;
