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
  }, []);

  const fetchSubjectAccuracy = useCallback(async () => {
    try {
      const data = await getMySubjectAccuracy();
      setSubjectAccuracy(data?.subjects ?? []);
    } catch {
      toast.error("Could not load subject accuracy.");
    }
  }, []);

  const fetchTrend = useCallback(async (params = {}) => {
    try {
      const data = await getMyImprovementTrend(params);
      setTrend(data?.trend ?? []);
    } catch {
      toast.error("Could not load improvement trend.");
    }
  }, []);

  const fetchWeakTopics = useCallback(async () => {
    try {
      const data = await getMyWeakTopics();
      setWeakTopics(data?.topics ?? []);
    } catch {
      toast.error("Could not load weak topics.");
    }
  }, []);

  const fetchInsights = useCallback(async () => {
    try {
      const data = await getMyInsights();
      setInsights(data?.insights ?? []);
    } catch {
      toast.error("Could not load insights.");
    }
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [perfData, accuracyData, weakData, insightData] = await Promise.all([
        getMyPerformance(),
        getMySubjectAccuracy(),
        getMyWeakTopics(),
        getMyInsights(),
      ]);
      setSummary(perfData?.performance ?? perfData);
      setSubjectAccuracy(accuracyData?.subjects ?? []);
      setWeakTopics(weakData?.topics ?? []);
      setInsights(insightData?.insights ?? []);
    } catch {
      toast.error("Could not load performance data.");
    } finally {
      setLoading(false);
    }
  }, []);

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