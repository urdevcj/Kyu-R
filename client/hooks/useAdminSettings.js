import { useCallback } from "react";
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

  const fetchSettings = useCallback(async () => {
    try {
      const data = await getPlatformSettings();
      setPlatformSettings(data);
    } catch {
      toast.error("Could not load platform settings.");
    }
  }, []);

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
    } catch {
      toast.error("Could not load scheduled access settings.");
    }
  }, []);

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
    } catch {
      toast.error("Could not load final defense status.");
    }
  }, []);

  const setFinalDefense = useCallback(async (enabled) => {
    try {
      await toggleFinalDefense(enabled);
      setFinalDefenseEnabled(enabled);
      toast.success(`Final defense mode ${enabled ? "enabled" : "disabled"}.`);
      return true;
    } catch {
      toast.error("Could not update final defense mode.");
      return false;
    }
  }, []);

  const fetchRoomCaps = useCallback(async () => {
    try {
      const data = await getRoomCapSettings();
      setRoomCaps(data);
    } catch {
      toast.error("Could not load room cap settings.");
    }
  }, []);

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