import { useCallback, useState } from "react";
import {
  getPlatformSettings,
  updatePlatformSettings,
  getScheduledAccess,
  updateScheduledAccess,
  getFinalDefenseStatus,
  toggleFinalDefense,
  getRoomCapSettings,
  updateRoomCapSettings,
} from "../services/admin.service";
import { useAdminStore, useUiStore } from "../store";

export function useAdminSettings() {
  const {
    platformSettings,
    roomCaps,
    scheduledAccess,
    finalDefenseEnabled,
    settingsLoaded,
    setPlatformSettings,
    setRoomCaps,
    setScheduledAccess,
    setFinalDefenseEnabled,
  } = useAdminStore();
  const { toast } = useUiStore();
  const [loadErrors, setLoadErrors] = useState({});

  const clearLoadError = useCallback((key) => {
    setLoadErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const data = await getPlatformSettings();
      setPlatformSettings(data);
      clearLoadError("platformSettings");
    } catch {
      setLoadErrors((current) => ({ ...current, platformSettings: "Could not load platform settings." }));
      toast.error("Could not load platform settings.");
    }
  }, [clearLoadError]);

  const saveSettings = useCallback(async (data) => {
    try {
      const updated = await updatePlatformSettings(data);
      setPlatformSettings(updated);
      toast.success("Settings saved.");
      return true;
    } catch (err) {
      toast.error(err.message ?? "Could not save settings.");
      return false;
    }
  }, []);

  const fetchScheduledAccess = useCallback(async () => {
    try {
      const data = await getScheduledAccess();
      setScheduledAccess(data);
      clearLoadError("scheduledAccess");
    } catch {
      setLoadErrors((current) => ({ ...current, scheduledAccess: "Could not load scheduled access settings." }));
      toast.error("Could not load scheduled access settings.");
    }
  }, [clearLoadError]);

  const saveScheduledAccess = useCallback(async (data) => {
    try {
      const updated = await updateScheduledAccess(data);
      setScheduledAccess(updated);
      toast.success("Scheduled access updated.");
      return true;
    } catch (err) {
      toast.error(err.message ?? "Could not update scheduled access.");
      return false;
    }
  }, []);

  const fetchFinalDefenseStatus = useCallback(async () => {
    try {
      const { enabled } = await getFinalDefenseStatus();
      setFinalDefenseEnabled(enabled);
      clearLoadError("finalDefense");
    } catch {
      setLoadErrors((current) => ({ ...current, finalDefense: "Could not load final defense status." }));
      toast.error("Could not load final defense status.");
    }
  }, [clearLoadError]);

  const setFinalDefense = useCallback(async (enabled) => {
    await toggleFinalDefense(enabled);
    setFinalDefenseEnabled(enabled);
    return true;
  }, []);

  const fetchRoomCaps = useCallback(async () => {
    try {
      const data = await getRoomCapSettings();
      setRoomCaps(data);
      clearLoadError("roomCaps");
    } catch {
      setLoadErrors((current) => ({ ...current, roomCaps: "Could not load room cap settings." }));
      toast.error("Could not load room cap settings.");
    }
  }, [clearLoadError]);

  const saveRoomCaps = useCallback(async (data) => {
    try {
      const updated = await updateRoomCapSettings(data);
      setRoomCaps(updated);
      toast.success("Room caps updated.");
      return true;
    } catch (err) {
      toast.error(err.message ?? "Could not update room caps.");
      return false;
    }
  }, []);

  return {
    platformSettings,
    loadErrors,
    roomCaps,
    scheduledAccess,
    finalDefenseEnabled,
    settingsLoaded,
    fetchSettings,
    saveSettings,
    fetchScheduledAccess,
    saveScheduledAccess,
    fetchFinalDefenseStatus,
    setFinalDefense,
    fetchRoomCaps,
    saveRoomCaps,
  };
}