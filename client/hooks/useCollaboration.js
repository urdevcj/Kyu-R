import { useState, useCallback } from "react";
import {
  getCollaborators,
  inviteCollaborator,
  removeCollaborator,
  getCollaborationLocks,
  acquireLock,
  releaseLock,
} from "../services/collaboration.service";
import { useUiStore } from "../store";

export function useCollaboration(quizId) {
  const [collaborators, setCollaborators] = useState([]);
  const [locks, setLocks] = useState({});
  const [loading, setLoading] = useState(false);
  const { toast } = useUiStore();

  const fetchCollaborators = useCallback(async () => {
    if (!quizId) return;
    setLoading(true);
    try {
      const data = await getCollaborators(quizId);
      setCollaborators(data);
    } catch {
      toast.error("Could not load collaborators.");
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  const invite = useCallback(
    async (data) => {
      try {
        const collaborator = await inviteCollaborator(quizId, data);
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

  const fetchLocks = useCallback(async () => {
    if (!quizId) return;
    try {
      const data = await getCollaborationLocks(quizId);
      const lockMap = Object.fromEntries(
        data.map((lock) => [lock.questionId, lock])
      );
      setLocks(lockMap);
    } catch {
      // Lock fetch failures are non-critical — the editor remains usable
    }
  }, [quizId]);

  const lockQuestion = useCallback(
    async (questionId) => {
      try {
        await acquireLock(quizId, questionId);
        setLocks((prev) => ({
          ...prev,
          [questionId]: { questionId, lockedByMe: true },
        }));
        return true;
      } catch {
        toast.error("This question is being edited by someone else.");
        return false;
      }
    },
    [quizId]
  );

  const unlockQuestion = useCallback(
    async (questionId) => {
      try {
        await releaseLock(quizId, questionId);
        setLocks((prev) => {
          const next = { ...prev };
          delete next[questionId];
          return next;
        });
      } catch {
        // Release failures are silent — the lock expires server-side anyway
      }
    },
    [quizId]
  );

  const isLocked = useCallback(
    (questionId) => {
      const lock = locks[questionId];
      return !!lock && !lock.lockedByMe;
    },
    [locks]
  );

  return {
    collaborators,
    locks,
    loading,
    fetchCollaborators,
    invite,
    remove,
    fetchLocks,
    lockQuestion,
    unlockQuestion,
    isLocked,
  };
}