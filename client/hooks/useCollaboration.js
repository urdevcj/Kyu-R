import { useState, useCallback } from "react";
import {
  getCollaborators,
  inviteCollaborator,
  removeCollaborator,
} from "../services/collaboration.service";
import { useUiStore } from "../store";

export function useCollaboration(quizId) {
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  const fetchCollaborators = useCallback(async () => {
    if (!quizId) return;
    setLoading(true);
    try {
      const data = await getCollaborators(quizId);
      setCollaborators(data?.collaborators ?? []);
    } catch {
      toast.error("Could not load collaborators.");
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  const invite = useCallback(
    async (data) => {
      try {
        const result = await inviteCollaborator(quizId, data);
        const collaborator = result?.collaborator ?? result;
        setCollaborators((prev) => [...prev, collaborator]);
        toast.success("Collaborator invited.");
        return true;
      } catch (err) {
        toast.error(err.message ?? "Could not invite collaborator.");
        return false;
      }
    },
    [quizId]
  );

  const remove = useCallback(
    async (userId) => {
      try {
        await removeCollaborator(quizId, userId);
        setCollaborators((prev) => prev.filter((c) => c.userId !== userId));
        toast.success("Collaborator removed.");
        return true;
      } catch {
        toast.error("Could not remove collaborator.");
        return false;
      }
    },
    [quizId]
  );


  return {
    collaborators,
    loading,
    fetchCollaborators,
    invite,
    remove,
  };
}