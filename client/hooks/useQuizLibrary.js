import { useState, useCallback } from "react";
import { getPublishedQuizzes, getQuizById } from "../services/quiz.service";
import { useUiStore } from "../store";

export function useQuizLibrary() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [filters, setFilters] = useState({
    subject: "",
    languageIds: [],
    difficulty: "",
    search: "",
    sort: "popular",
    page: 1,
    limit: 20,
  });
  const { toast } = useUiStore();

  const fetchQuizzes = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const params = { ...filters, ...overrides };
      const data = await getPublishedQuizzes(params);
      const items = Array.isArray(data?.quizzes) ? data.quizzes : [];
      const requestedPage = Number(overrides.page ?? filters.page) || 1;
      setQuizzes((previous) => requestedPage === 1 ? items : [...previous, ...items]);
      setHasMore(Boolean(data?.hasMore));
      setFilters((previous) => ({ ...previous, ...overrides }));
      return items;
    } catch (error) {
      toast?.error?.(error?.message || "Could not load quizzes.");
      return [];
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  const fetchNextPage = useCallback(() => {
    if (!loading && hasMore) fetchQuizzes({ page: filters.page + 1 });
  }, [filters.page, fetchQuizzes, hasMore, loading]);

  const applyFilter = useCallback((key, value) => {
    fetchQuizzes({ [key]: value, page: 1 });
  }, [fetchQuizzes]);

  const search = useCallback((query) => {
    fetchQuizzes({ search: query, page: 1 });
  }, [fetchQuizzes]);

  const fetchQuizDetail = useCallback(async (quizId) => {
    if (quizId == null || quizId === "") return null;
    setLoading(true);
    setSelectedQuiz(null);
    try {
      const data = await getQuizById(quizId);
      setSelectedQuiz(data ?? null);
      return data ?? null;
    } catch (error) {
      toast?.error?.(error?.message || "Could not load quiz details.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const clearSelectedQuiz = useCallback(() => setSelectedQuiz(null), []);

  const resetFilters = useCallback(() => {
    fetchQuizzes({ subject: "", languageIds: [], difficulty: "", search: "", sort: "popular", page: 1 });
  }, [fetchQuizzes]);

  return {
    quizzes,
    selectedQuiz,
    loading,
    hasMore,
    filters,
    fetchQuizzes,
    fetchNextPage,
    applyFilter,
    search,
    fetchQuizDetail,
    clearSelectedQuiz,
    resetFilters,
  };
}
