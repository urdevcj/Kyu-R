import { useState, useCallback } from "react";
import {
  getMyPerformance,
  getMySubjectAccuracy,
  getMyImprovementTrend,
  getMyWeakTopics,
  getMyInsights,
} from "../services/performance.service";
import { useUiStore } from "../store";

export function usePerformance() {
  const [summary, setSummary] = useState(null);
  const [subjectAccuracy, setSubjectAccuracy] = useState([]);
  const [trend, setTrend] = useState([]);
  const [weakTopics, setWeakTopics] = useState([]);
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getMyPerformance();
      setSummary(data?.performance ?? data);
    } catch {
      toast.error("Could not load performance summary.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchSubjectAccuracy = useCallback(async () => {
    try {
      const data = await getMySubjectAccuracy();
      setSubjectAccuracy(Array.isArray(data?.subjects) ? data.subjects : []);
    } catch {
      toast.error("Could not load subject accuracy.");
    }
  }, [toast]);

  const fetchTrend = useCallback(async (params = {}) => {
    try {
      const data = await getMyImprovementTrend(params);
      setTrend(Array.isArray(data?.trend) ? data.trend : []);
    } catch {
      toast.error("Could not load improvement trend.");
    }
  }, [toast]);

  const fetchWeakTopics = useCallback(async () => {
    try {
      const data = await getMyWeakTopics();
      setWeakTopics(Array.isArray(data?.topics) ? data.topics : []);
    } catch {
      toast.error("Could not load subjects to review.");
    }
  }, [toast]);

  const fetchInsights = useCallback(async () => {
    try {
      const data = await getMyInsights();
      setInsights(Array.isArray(data?.insights) ? data.insights : []);
    } catch {
      toast.error("Could not load insights.");
    }
  }, [toast]);

  const fetchAll = useCallback(async () => {
    setLoading(true);

    try {
      const results = await Promise.allSettled([
        getMyPerformance(),
        getMySubjectAccuracy(),
        getMyWeakTopics(),
        getMyInsights(),
      ]);

      const [performanceResult, accuracyResult, weakTopicsResult, insightsResult] = results;

      if (performanceResult.status === "fulfilled") {
        const data = performanceResult.value;
        setSummary(data?.performance ?? data);
      } else {
        toast.error("Could not load performance summary.");
      }

      if (accuracyResult.status === "fulfilled") {
        setSubjectAccuracy(
          Array.isArray(accuracyResult.value?.subjects)
            ? accuracyResult.value.subjects
            : []
        );
      } else {
        toast.error("Could not load subject accuracy.");
      }

      if (weakTopicsResult.status === "fulfilled") {
        setWeakTopics(
          Array.isArray(weakTopicsResult.value?.topics)
            ? weakTopicsResult.value.topics
            : []
        );
      } else {
        toast.error("Could not load subjects to review.");
      }

      if (insightsResult.status === "fulfilled") {
        setInsights(
          Array.isArray(insightsResult.value?.insights)
            ? insightsResult.value.insights
            : []
        );
      } else {
        toast.error("Could not load insights.");
      }
    } finally {
      setLoading(false);
    }
  }, [toast]);

  return {
    summary,
    subjectAccuracy,
    trend,
    weakTopics,
    insights,
    loading,
    fetchSummary,
    fetchSubjectAccuracy,
    fetchTrend,
    fetchWeakTopics,
    fetchInsights,
    fetchAll,
  };
}