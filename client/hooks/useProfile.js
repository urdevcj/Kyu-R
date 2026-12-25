import { useState, useCallback } from "react";
import {
  getMyProfile,
  updateMyProfile,
  getMyQuizHistory,
} from "../services/user.service";
import { useAuthStore, useUiStore } from "../store";

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const loading = profileLoading || historyLoading;
  const { toast } = useUiStore();
  const { user, setProfile: setAuthProfile } = useAuthStore();

  const fetchProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError(null);
    try {
      const data = await getMyProfile();
      const databaseProfile = data?.user ?? data;
      setProfile(databaseProfile);
      setAuthProfile(databaseProfile);
    } catch (error) {
      const message = error?.message ?? "Could not load profile.";
      setProfileError(message);
      toast.error(message);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (data) => {
    try {
      const updated = await updateMyProfile(data);
      const databaseProfile = updated?.user ?? updated;
      setProfile(databaseProfile);
      setAuthProfile(databaseProfile);
      toast.success("Profile updated.");
      return true;
    } catch (err) {
      toast.error(err.message ?? "Could not update profile.");
      return false;
    }
  }, []);

  const fetchHistory = useCallback(async (params = {}) => {
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const data = await getMyQuizHistory(params);
      setHistory(data?.history ?? []);
    } catch (error) {
      const message = error?.message ?? "Could not load quiz history.";
      setHistoryError(message);
      toast.error(message);
    } finally {
      setHistoryLoading(false);
    }
  }, []);


  return {
    profile,
    profileError,
    history,
    historyError,
    loading,
    user,
    fetchProfile,
    updateProfile,
    fetchHistory,
  };
}