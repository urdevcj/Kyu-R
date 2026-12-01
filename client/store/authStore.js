import { create } from "zustand";
import { Roles, resolveHighestRole } from "../utils/roles";

const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  googlePhotoUrl: null,
  roles: [],
  highestRole: Roles.STUDENT,
  token: null,
  loading: true,
  initialized: false,

  setUser: (user) => set({ user }),

  setProfile: (profile) => set({ profile }),

  setRoles: (roles) => {
    const highestRole = resolveHighestRole(roles);
    set({ roles, highestRole });
  },

  setGooglePhotoUrl: (googlePhotoUrl) => set({ googlePhotoUrl: googlePhotoUrl ?? null }),

  setToken: (token) => set({ token }),

  setLoading: (loading) => set({ loading }),

  setInitialized: (initialized) => set({ initialized }),

  hydrate: (user, roles, token, profile = null, googlePhotoUrl = null) => {
    const highestRole = resolveHighestRole(roles);
    set({ user, profile, googlePhotoUrl, roles, highestRole, token, loading: false, initialized: true });
  },

  clear: () =>
    set({
      user: null,
      profile: null,
      googlePhotoUrl: null,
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

export default useAuthStore;
