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
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();
  const { user } = useAuthStore();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyProfile();
      setProfile(data?.user ?? data);
    } catch {
      toast.error("Could not load profile.");
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProfile = useCallback(async (data) => {
    try {
      const updated = await updateMyProfile(data);
      setProfile(updated?.user ?? updated);
      toast.success("Profile updated.");
      return true;
    } catch (err) {
      toast.error(err.message ?? "Could not update profile.");
      return false;
    }
  }, []);

  const fetchHistory = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const data = await getMyQuizHistory(params);
      setHistory(data?.history ?? []);
    } catch {
      toast.error("Could not load quiz history.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSavedQuizzes = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const data = await getMySavedQuizzes(params);
      setSavedQuizzes(data?.quizzes ?? []);
    } catch {
      toast.error("Could not load saved quizzes.");
    } finally {
      setLoading(false);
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