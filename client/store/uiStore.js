import { create } from "zustand";

let toastId = 0;

const useUiStore = create((set, get) => ({
  toasts: [],
  modal: null,
  modalProps: {},
  loading: {},

  addToast: (message, type = "info", duration = 4000) => {
    const id = ++toastId;
    set((state) => ({
      toasts: [...state.toasts, { id, message, type, duration }],
    }));
    if (duration > 0) {
      setTimeout(() => get().removeToast(id), duration);
    }
    return id;
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  clearToasts: () => set({ toasts: [] }),

  toast: {
    info: (message, duration) =>
      useUiStore.getState().addToast(message, "info", duration),
    success: (message, duration) =>
      useUiStore.getState().addToast(message, "success", duration),
    error: (message, duration) =>
      useUiStore.getState().addToast(message, "error", duration),
    warning: (message, duration) =>
      useUiStore.getState().addToast(message, "warning", duration),
  },

  openModal: (modal, props = {}) => set({ modal, modalProps: props }),

  closeModal: () => set({ modal: null, modalProps: {} }),

  setLoading: (key, value) =>
    set((state) => ({
      loading: { ...state.loading, [key]: value },
    })),

  isLoading: (key) => !!get().loading[key],

  clearLoading: () => set({ loading: {} }),
}));

export default useUiStore;