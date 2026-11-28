import { create } from "zustand";
import { GAME_PHASE } from "../utils/constants";

const useGameStore = create((set, get) => ({
  phase: GAME_PHASE.LOBBY,
  currentQuestion: null,
  questionIndex: 0,
  totalQuestions: 0,
  startTime: null,
  duration: null,
  myAnswer: null,
  myAnswerSubmitted: false,
  myScore: 0,
  questionResult: null,
  answerFeedback: null,

  setPhase: (phase) => set({ phase }),

  startQuestion: (question, questionIndex, totalQuestions, startTime, duration) =>
    set({
      phase: GAME_PHASE.QUESTION,
      currentQuestion: question,
      questionIndex,
      totalQuestions,
      startTime,
      duration,
      myAnswer: null,
      myAnswerSubmitted: false,
      questionResult: null,
      answerFeedback: null,
    }),

  submitAnswer: (choiceId) => {
    if (get().myAnswerSubmitted) return;
    set({ myAnswer: choiceId, myAnswerSubmitted: true });
  },

  setQuestionResult: (result) =>
    set({ phase: GAME_PHASE.RESULTS, questionResult: result }),

  setAnswerFeedback: (feedback) => set({ answerFeedback: feedback }),

  setMyScore: (score) => set({ myScore: score }),

  setFinished: () => set({ phase: GAME_PHASE.FINISHED }),

  getTimeRemaining: () => {
    const { startTime, duration } = get();
    if (!startTime || !duration) return 0;
    const remaining = startTime + duration * 1000 - Date.now();
    return Math.max(0, Math.floor(remaining / 1000));
  },

  getTimeRemainingMs: () => {
    const { startTime, duration } = get();
    if (!startTime || !duration) return 0;
    return Math.max(0, startTime + duration * 1000 - Date.now());
  },

  isAnswerSubmitted: () => get().myAnswerSubmitted,

  clear: () =>
    set({
      phase: GAME_PHASE.LOBBY,
      currentQuestion: null,
      questionIndex: 0,
      totalQuestions: 0,
      startTime: null,
      duration: null,
      myAnswer: null,
      myAnswerSubmitted: false,
      myScore: 0,
      questionResult: null,
      answerFeedback: null,
    }),
}));

export default useGameStore;