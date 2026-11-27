import { create } from "zustand";

const useAdminStore = create((set, get) => ({
  platformSettings: null,
  roomCaps: null,
  scheduledAccess: null,
  finalDefenseEnabled: false,
  panelistList: [],
  testingAllowlist: [],
  settingsLoaded: false,

  setPlatformSettings: (settings) =>
    set({
      platformSettings: settings,
      roomCaps: settings.roomCaps ?? null,
      scheduledAccess: settings.scheduledAccess ?? null,
      finalDefenseEnabled: settings.finalDefenseEnabled ?? false,
      settingsLoaded: true,
    }),

  setRoomCaps: (roomCaps) =>
    set((state) => ({
      roomCaps,
      platformSettings: state.platformSettings
        ? { ...state.platformSettings, roomCaps }
        : state.platformSettings,
    })),

  setScheduledAccess: (scheduledAccess) =>
    set((state) => ({
      scheduledAccess,
      platformSettings: state.platformSettings
        ? { ...state.platformSettings, scheduledAccess }
        : state.platformSettings,
    })),

  setFinalDefenseEnabled: (enabled) =>
    set((state) => ({
      finalDefenseEnabled: enabled,
      platformSettings: state.platformSettings
        ? { ...state.platformSettings, finalDefenseEnabled: enabled }
        : state.platformSettings,
    })),

  setPanelistList: (panelistList) => set({ panelistList }),

  addPanelist: (panelist) =>
    set((state) => ({
      panelistList: [...state.panelistList, panelist],
    })),

  removePanelist: (userId) =>
    set((state) => ({
      panelistList: state.panelistList.filter((p) => p.userId !== userId),
    })),

  setTestingAllowlist: (testingAllowlist) => set({ testingAllowlist }),

  addToAllowlist: (user) =>
    set((state) => ({
      testingAllowlist: [...state.testingAllowlist, user],
    })),

  removeFromAllowlist: (userId) =>
    set((state) => ({
      testingAllowlist: state.testingAllowlist.filter((u) => u.userId !== userId),
    })),

  getRoomCap: (role) => {
    const caps = get().roomCaps;
    if (!caps) return null;
    return caps[role] ?? null;
  },

  isWithinScheduledAccess: () => {
    const { scheduledAccess } = get();
    if (!scheduledAccess?.enabled) return true;

    const now = new Date();
    const start = new Date(scheduledAccess.startTime);
    const end = new Date(scheduledAccess.endTime);
    return now >= start && now <= end;
  },

  clear: () =>
    set({
      platformSettings: null,
      roomCaps: null,
      scheduledAccess: null,
      finalDefenseEnabled: false,
      panelistList: [],
      testingAllowlist: [],
      settingsLoaded: false,
    }),
}));

export default useAdminStore;