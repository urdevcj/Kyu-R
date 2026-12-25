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
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setErrors((current) => ({ ...current, summary: null }));
    try {
      const data = await getMyPerformance();
      setSummary(data?.performance ?? data);
    } catch (error) {
      const message = error?.message || "Could not load performance summary.";
      setErrors((current) => ({ ...current, summary: message }));
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchSubjectAccuracy = useCallback(async () => {
    setErrors((current) => ({ ...current, subjectAccuracy: null }));
    try {
      const data = await getMySubjectAccuracy();
      setSubjectAccuracy(Array.isArray(data?.subjects) ? data.subjects : []);
    } catch (error) {
      const message = error?.message || "Could not load subject accuracy.";
      setErrors((current) => ({ ...current, subjectAccuracy: message }));
      toast.error(message);
    }
  }, [toast]);

  const fetchTrend = useCallback(async (params = {}) => {
    setErrors((current) => ({ ...current, trend: null }));
    try {
      const data = await getMyImprovementTrend(params);
      setTrend(Array.isArray(data?.trend) ? data.trend : []);
    } catch (error) {
      const message = error?.message || "Could not load improvement trend.";
      setErrors((current) => ({ ...current, trend: message }));
      toast.error(message);
    }
  }, [toast]);

  const fetchWeakTopics = useCallback(async () => {
    setErrors((current) => ({ ...current, weakTopics: null }));
    try {
      const data = await getMyWeakTopics();
      setWeakTopics(Array.isArray(data?.topics) ? data.topics : []);
    } catch (error) {
      const message = error?.message || "Could not load subjects to review.";
      setErrors((current) => ({ ...current, weakTopics: message }));
      toast.error(message);
    }
  }, [toast]);

  const fetchInsights = useCallback(async () => {
    setErrors((current) => ({ ...current, insights: null }));
    try {
      const data = await getMyInsights();
      setInsights(Array.isArray(data?.insights) ? data.insights : []);
    } catch (error) {
      const message = error?.message || "Could not load insights.";
      setErrors((current) => ({ ...current, insights: message }));
      toast.error(message);
    }
  }, [toast]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setErrors((current) => ({ ...current, summary: null, subjectAccuracy: null, weakTopics: null, insights: null }));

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
        setErrors((current) => ({ ...current, summary: "Could not load performance summary." }));
        toast.error("Could not load performance summary.");
      }

      if (accuracyResult.status === "fulfilled") {
        setSubjectAccuracy(
          Array.isArray(accuracyResult.value?.subjects)
            ? accuracyResult.value.subjects
            : []
        );
      } else {
        setErrors((current) => ({ ...current, subjectAccuracy: "Could not load subject accuracy." }));
        toast.error("Could not load subject accuracy.");
      }

      if (weakTopicsResult.status === "fulfilled") {
        setWeakTopics(
          Array.isArray(weakTopicsResult.value?.topics)
            ? weakTopicsResult.value.topics
            : []
        );
      } else {
        setErrors((current) => ({ ...current, weakTopics: "Could not load subjects to review." }));
        toast.error("Could not load subjects to review.");
      }

      if (insightsResult.status === "fulfilled") {
        setInsights(
          Array.isArray(insightsResult.value?.insights)
            ? insightsResult.value.insights
            : []
        );
      } else {
        setErrors((current) => ({ ...current, insights: "Could not load insights." }));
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
    errors,
    loading,
    fetchSummary,
    fetchSubjectAccuracy,
    fetchTrend,
    fetchWeakTopics,
    fetchInsights,
    fetchAll,
  };
}