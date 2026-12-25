import { useState, useCallback, useRef } from "react";
import { getPublishedQuizzes, getQuizById } from "../services/quiz.service";
import { useUiStore } from "../store";

export function useQuizLibrary() {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [listError, setListError] = useState(null);
  const [detailError, setDetailError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const listRequestId = useRef(0);
  const detailRequestId = useRef(0);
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
    const requestId = ++listRequestId.current;
    const params = { ...filters, ...overrides };
    const requestedPage = Math.max(1, Number(params.page) || 1);
    const appendResults = requestedPage > 1;

    setLoading(true);
    setLoadingMore(appendResults);
    setListError(null);

    try {
      const data = await getPublishedQuizzes(params);
      const items = Array.isArray(data?.quizzes) ? data.quizzes : [];

      if (requestId !== listRequestId.current) return [];
      setQuizzes((previous) => appendResults ? [...previous, ...items] : items);
      setTotal(Number.isFinite(Number(data?.total)) ? Number(data.total) : items.length);
      setHasMore(Boolean(data?.hasMore));
      setFilters((previous) => ({ ...previous, ...overrides, page: requestedPage }));
      return items;
    } catch (error) {
      if (requestId === listRequestId.current) {
        const message = error?.message || "Could not load quizzes.";
        setListError(message);
        toast?.error?.(message);
      }
      return [];
    } finally {
      if (requestId === listRequestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, [filters, toast]);

  const fetchNextPage = useCallback(() => {
    if (!loading && hasMore) {
      fetchQuizzes({ page: filters.page + 1 });
    }
  }, [filters.page, fetchQuizzes, hasMore, loading]);

  const applyFilter = useCallback((key, value) => {
    fetchQuizzes({ [key]: value, page: 1 });
  }, [fetchQuizzes]);

  const search = useCallback((query) => {
    fetchQuizzes({ search: query, page: 1 });
  }, [fetchQuizzes]);

  const fetchQuizDetail = useCallback(async (quizId) => {
    if (quizId == null || quizId === "") return null;
    const requestId = ++detailRequestId.current;
    setLoading(true);
    setDetailError(null);
    setSelectedQuiz(null);
    try {
      const data = await getQuizById(quizId);
      if (requestId !== detailRequestId.current) return null;
      setSelectedQuiz(data ?? null);
      return data ?? null;
    } catch (error) {
      if (requestId === detailRequestId.current) {
        const message = error?.message || "Could not load quiz details.";
        setDetailError(message);
        toast?.error?.(message);
      }
      return null;
    } finally {
      if (requestId === detailRequestId.current) setLoading(false);
    }
  }, [toast]);

  const updateSelectedQuiz = useCallback((updatedQuiz) => {
    if (!updatedQuiz || typeof updatedQuiz !== "object") return;
    setSelectedQuiz((current) => current
      ? { ...current, ...updatedQuiz }
      : current);
  }, []);

  const clearSelectedQuiz = useCallback(() => {
    detailRequestId.current += 1;
    setSelectedQuiz(null);
    setDetailError(null);
    setLoading(false);
  }, []);

  const resetFilters = useCallback(() => {
    fetchQuizzes({
      subject: "",
      languageIds: [],
      difficulty: "",
      search: "",
      sort: "popular",
      page: 1,
    });
  }, [fetchQuizzes]);

  return {
    quizzes,
    selectedQuiz,
    listError,
    detailError,
    loading,
    loadingMore,
    total,
    hasMore,
    filters,
    fetchQuizzes,
    fetchNextPage,
    applyFilter,
    search,
    fetchQuizDetail,
    updateSelectedQuiz,
    clearSelectedQuiz,
    resetFilters,
  };
}
