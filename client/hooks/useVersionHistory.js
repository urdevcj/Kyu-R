import { useState, useCallback } from "react";
import {
  getVersionHistory,
  getVersionById,
  revertToVersion,
} from "../services/versionHistory.service";
import { useUiStore } from "../store";

export function useVersionHistory(quizId) {
  const [versions, setVersions] = useState([]);
  const [selectedVersion, setSelectedVersion] = useState(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  const fetchVersions = useCallback(async () => {
    if (!quizId) return;
    setLoading(true);
    try {
      const data = await getVersionHistory(quizId);
      setVersions(data?.versions ?? []);
    } catch {
      toast.error("Could not load version history.");
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  const previewVersion = useCallback(
    async (versionId) => {
      if (!quizId) return null;
      try {
        const data = await getVersionById(quizId, versionId);
        setSelectedVersion(data?.version ?? data);
        return data?.version ?? data;
      } catch {
        toast.error("Could not load this version.");
        return null;
      }
    },
    [quizId]
  );

  const revert = useCallback(
    async (versionId) => {
      if (!quizId) return false;
      try {
        await revertToVersion(quizId, versionId);
        setSelectedVersion(null);
        await fetchVersions();
        toast.success("Quiz reverted to selected version.");
        return true;
      } catch {
        toast.error("Could not revert to this version.");
        return false;
      }
    },
    [quizId, fetchVersions]
  );

  const clearSelectedVersion = useCallback(() => setSelectedVersion(null), []);

  return {
    versions,
    selectedVersion,
    loading,
    fetchVersions,
    previewVersion,
    revert,
    clearSelectedVersion,
  };
}