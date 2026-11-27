import { useState, useCallback } from "react";
import { getActiveSubjects } from "../services/subject.service";
import { useUiStore } from "../store";

export function useSmartRandom() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [questionCount, setQuestionCount] = useState(10);
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getActiveSubjects();
      setSubjects(data);
    } catch {
      toast.error("Could not load subjects.");
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleSubject = useCallback((subjectId) => {
    setSelectedSubjects((prev) =>
      prev.includes(subjectId)
        ? prev.filter((id) => id !== subjectId)
        : [...prev, subjectId]
    );
  }, []);

  const selectAllSubjects = useCallback(() => {
    setSelectedSubjects(subjects.map((s) => s.id));
  }, [subjects]);

  const clearSubjects = useCallback(() => setSelectedSubjects([]), []);

  const buildConfig = useCallback(() => {
    return {
      subjectIds: selectedSubjects,
      questionCount,
      difficulty: difficulty || undefined,
    };
  }, [selectedSubjects, questionCount, difficulty]);

  const isConfigValid = useCallback(() => {
    return selectedSubjects.length > 0 && questionCount > 0;
  }, [selectedSubjects, questionCount]);

  return {
    subjects,
    selectedSubjects,
    questionCount,
    difficulty,
    loading,
    fetchSubjects,
    toggleSubject,
    selectAllSubjects,
    clearSubjects,
    setQuestionCount,
    setDifficulty,
    buildConfig,
    isConfigValid,
  };
}