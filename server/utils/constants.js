export const ROOM_CODE_LENGTH = 6;

export const RETRY_MAX_ATTEMPTS = 3;
export const RETRY_DELAY_MS     = 500;

export const BASE_POINTS = Object.freeze({
  Easy:   500,
  Medium: 1000,
  Hard:   1500,
  Expert: 2000,
});

export const QUESTION_TIMER_MIN_MS = 20_000;
export const QUESTION_TIMER_MAX_MS = 300_000;

export const MAX_COLLABORATORS     = 7;
export const MAX_PANELISTS         = 6;
export const MAX_QUIZ_VERSIONS     = 10;

export const DEFAULT_PLAYER_LIMIT  = 8;
export const MAX_PLAYER_LIMIT      = 20;
export const MIN_PLAYER_LIMIT      = 2;

export const TEAM_CLASH_MAX_TEAMS       = 2;
export const TEAM_CLASH_MAX_PER_TEAM    = 6;

export const SMART_RANDOM_MIN_QUIZZES   = 5;
export const SMART_RANDOM_MIN_QUESTIONS = 50;

export const DIFFICULTY_DISTRIBUTION = Object.freeze({
  Easy:   0.25,
  Medium: 0.25,
  Hard:   0.25,
  Expert: 0.25,
});

export const ROOM_CAPS = Object.freeze({
  Student: 5,
  Teacher: 10,
});

export const RECONNECT_WINDOW_MS = 30_000;

export const SOLO_MODE_POSITION  = 1;
export const SOLO_MODE_TOTAL     = 1;