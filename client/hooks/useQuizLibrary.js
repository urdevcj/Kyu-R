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
    difficulty: "",
    search: "",
    page: 1,
    limit: 20,
  });
  const { toast } = useUiStore();

  const fetchQuizzes = useCallback(
    async (overrides = {}) => {
      setLoading(true);
      try {
        const params = { ...filters, ...overrides };
        const data = await getPublishedQuizzes(params);
        const isFirstPage = (overrides.page ?? filters.page) === 1;

        setQuizzes((prev) => (isFirstPage ? data.quizzes : [...prev, ...data.quizzes]));
        setHasMore(data.hasMore ?? false);
        setFilters((prev) => ({ ...prev, ...overrides }));
      } catch {
        toast.error("Could not load quizzes.");
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  const fetchNextPage = useCallback(() => {
    fetchQuizzes({ page: filters.page + 1 });
  }, [filters.page, fetchQuizzes]);

  const applyFilter = useCallback(
    (key, value) => {
      fetchQuizzes({ [key]: value, page: 1 });
    },
    [fetchQuizzes]
  );

  const search = useCallback(
    (query) => {
      fetchQuizzes({ search: query, page: 1 });
    },
    [fetchQuizzes]
  );

  const fetchQuizDetail = useCallback(async (quizId) => {
    setLoading(true);
    try {
      const data = await getQuizById(quizId);
      setSelectedQuiz(data);
      return data;
    } catch {
      toast.error("Could not load quiz details.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSelectedQuiz = useCallback(() => setSelectedQuiz(null), []);

  const resetFilters = useCallback(() => {
    fetchQuizzes({
      subject: "",
      difficulty: "",
      search: "",
      page: 1,
    });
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