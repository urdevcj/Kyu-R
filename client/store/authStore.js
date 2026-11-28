import { create } from "zustand";
import { Roles, resolveHighestRole } from "../utils/roles";

const useAuthStore = create((set, get) => ({
  user: null,
  roles: [],
  highestRole: Roles.STUDENT,
  token: null,
  loading: true,
  initialized: false,

  setUser: (user) => set({ user }),

  setRoles: (roles) => {
    const highestRole = resolveHighestRole(roles);
    set({ roles, highestRole });
  },

  setToken: (token) => set({ token }),

  setLoading: (loading) => set({ loading }),

  setInitialized: (initialized) => set({ initialized }),

  hydrate: (user, roles, token) => {
    const highestRole = resolveHighestRole(roles);
    set({ user, roles, highestRole, token, loading: false, initialized: true });
  },

  clear: () =>
    set({
      user: null,
      roles: [],
      highestRole: Roles.STUDENT,
      token: null,
      loading: false,
      initialized: true,
    }),

  isAuthenticated: () => !!get().user,

  hasRole: (role) => get().roles.includes(role),

  isAdmin: () => {
    const highest = get().highestRole;
    return highest === Roles.DEVELOPER || highest === Roles.RESEARCHER;
  },
}));

export { useAuthStore };

export default useAuthStore;