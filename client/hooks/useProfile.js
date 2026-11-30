import { useState, useCallback } from "react";
import {
  getMyProfile,
  updateMyProfile,
  getMyQuizHistory,
  getMySavedQuizzes,
  saveQuiz,
  unsaveQuiz,
  checkQuizSaved,
} from "../services/user.service";
import { useAuthStore, useUiStore } from "../store";

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);
  const [savedQuizzes, setSavedQuizzes] = useState([]);
  const [profileLoading, setProfileLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedError, setSavedError] = useState(false);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const loading = profileLoading || historyLoading || savedLoading;
  const { toast } = useUiStore();
  const { user, setProfile: setAuthProfile } = useAuthStore();

  const fetchProfile = useCallback(async () => {
    setProfileLoading(true);
    try {
      const data = await getMyProfile();
      const databaseProfile = data?.user ?? data;
      setProfile(databaseProfile);
      setAuthProfile(databaseProfile);
    } catch {
      toast.error("Could not load profile.");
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
    try {
      const data = await getMyQuizHistory(params);
      setHistory(data?.history ?? []);
    } catch {
      toast.error("Could not load quiz history.");
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const fetchSavedQuizzes = useCallback(async (params = {}) => {
    setSavedLoading(true);
    setSavedError(false);
    try {
      const data = await getMySavedQuizzes(params);
      setSavedQuizzes(Array.isArray(data?.quizzes) ? data.quizzes : []);
      return true;
    } catch (error) {
      setSavedError(true);
      console.error("Could not load saved quizzes:", error);
      return false;
    } finally {
      setSavedLoaded(true);
      setSavedLoading(false);
    }
  }, []);

  const toggleSaveQuiz = useCallback(async (quizId, currentlySaved) => {
    try {
      if (currentlySaved) {
        await unsaveQuiz(quizId);
        setSavedQuizzes((prev) => prev.filter((q) => q.id !== quizId));
        toast.success("Quiz removed from saved.");
      } else {
        await saveQuiz(quizId);
        toast.success("Quiz saved.");
      }
      return true;
    } catch {
      toast.error("Could not update saved quizzes.");
      return false;
    }
  }, []);

  const isSavedQuiz = useCallback(async (quizId) => {
    try {
      const { saved } = await checkQuizSaved(quizId);
      return saved;
    } catch {
      return false;
    }
  }, []);

  return {
    profile,
    history,
    savedQuizzes,
    savedLoading,
    savedError,
    savedLoaded,
    loading,
    user,
    fetchProfile,
    updateProfile,
    fetchHistory,
    fetchSavedQuizzes,
    toggleSaveQuiz,
    isSavedQuiz,
  };
}