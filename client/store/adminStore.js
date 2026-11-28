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

    const startValue = scheduledAccess.start_time ?? scheduledAccess.startTime;
    const endValue = scheduledAccess.end_time ?? scheduledAccess.endTime;
    if (!startValue || !endValue) return true;
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const hour = Number(parts.find((part) => part.type === "hour")?.value);
    const minute = Number(parts.find((part) => part.type === "minute")?.value);
    const currentMinutes = hour * 60 + minute;
    const [startHour, startMinute] = String(startValue).split(":").map(Number);
    const [endHour, endMinute] = String(endValue).split(":").map(Number);
    if ([startHour, startMinute, endHour, endMinute].some(Number.isNaN)) return true;
    return currentMinutes >= startHour * 60 + startMinute && currentMinutes <= endHour * 60 + endMinute;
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