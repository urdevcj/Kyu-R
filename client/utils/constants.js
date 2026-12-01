export const APP_NAME = "Kyu-R";
export const APP_TAGLINE = "Learn. Compete. Grow.";

export const ROUTES = {
  HOME: "/",
  ABOUT_US: "/about-qr",
  ABOUT_US_PAGES: {
    ABOUT: "/about-qr/about-qr",
    RESEARCHERS: "/about-qr/researchers",
    PRIVACY_POLICY: "/about-qr/privacy-policy",
    TERMS_OF_USE: "/about-qr/terms-of-use",
    CODE_OF_CONDUCT: "/about-qr/code-of-conduct",
    CONTENT_GUIDELINES: "/about-qr/content-guidelines",
    LICENSES: "/about-qr/licenses",
  },
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  DASHBOARD: "/dashboard",
  ANNOUNCEMENTS: "/announcements",
  NOTIFICATIONS: "/notifications",
  LIBRARY: "/library",
  CREATE: "/create",
  ROOM_CREATE: "/room/create",
  PROFILE: "/profile",
  PROFILE_SETTINGS: "/profile/settings",
  PROFILE_HISTORY: "/profile/history",
  HISTORY: "/profile/history",
  FORGOT_PASSWORD: "/auth/forgot-password",
  QUIZ_DETAIL: (quizId) => `/library/${quizId}`,
  QUIZ_EDIT: (quizId) => `/create/${quizId}`,
  REVIEW: (sessionId) => `/review/${sessionId}`,
  ROOM_LOBBY: (roomId) => `/room/${roomId}/lobby`,
  PERFORMANCE: "/performance",
  LEADERBOARD: "/leaderboard",
  ADMIN: "/admin",
  ADMIN_ANNOUNCEMENTS: "/admin/announcements",
  ADMIN_USERS: "/admin/users",
  ADMIN_SUBJECTS: "/admin/subjects",
  ADMIN_LANGUAGES: "/admin/languages",
  ADMIN_SETTINGS: "/admin/settings",
  ADMIN_REPORTS: "/admin/reports",
  ADMIN_RESEARCH: "/admin/research",
  ADMIN_RESEARCHERS: "/admin/researchers",
};

export const PROFILE_TABS = {
  OVERVIEW: "overview",
  HISTORY: "history",
  PERFORMANCE: "performance",
  SETTINGS: "settings",
};

export const PROFILE_TAB_ITEMS = [
  { id: PROFILE_TABS.OVERVIEW, label: "Overview" },
  { id: PROFILE_TABS.PERFORMANCE, label: "Performance" },
];

export const PROFILE_OVERVIEW_HISTORY_LIMIT = 5;
export const PROFILE_HISTORY_PAGE_SIZE = 10;

export const GAME_MODES = {
  RUSH: "rush",
  NORMAL: "normal",
};

export const ROOM_VISIBILITY = {
  PUBLIC: "public",
  PRIVATE: "private",
};

export const QUIZ_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  UNPUBLISHED: "unpublished",
};

export const GAME_PHASE = {
  LOBBY: "lobby",
  STARTING: "starting",
  QUESTION: "question",
  RESULTS: "results",
  WAITING: "waiting",
  FINISHED: "finished",
};

export const PLAYER_STATUS = {
  CONNECTED: "connected",
  DISCONNECTED: "disconnected",
  RECONNECTING: "reconnecting",
};

export const DIFFICULTY = {
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
  EXPERT: "expert",
};

export const DIFFICULTY_POINTS = {
  [DIFFICULTY.EASY]: 500,
  [DIFFICULTY.MEDIUM]: 1000,
  [DIFFICULTY.HARD]: 1500,
  [DIFFICULTY.EXPERT]: 2000,
};

export const DIFFICULTY_LABELS = {
  [DIFFICULTY.EASY]: "Easy",
  [DIFFICULTY.MEDIUM]: "Medium",
  [DIFFICULTY.HARD]: "Hard",
  [DIFFICULTY.EXPERT]: "Expert",
};

export const QUESTION_TIMER = {
  MIN: 20,
  MAX: 300,
  DEFAULT: 30,
};

export const ROOM_CODE_LENGTH = 6;

export const MAX_HOSTED_ROOMS_PER_ACCOUNT = 1;

export const ANSWER_COLORS = ["red", "blue", "green", "orange"];

export const RECONNECT_WINDOW_MS = 30_000;

export const SUPPORTED_LANGUAGES = {
  ENGLISH: "english",
  FILIPINO: "filipino",
};

export const QUIZ_CONSTRAINTS = {
  TITLE_MAX: 100,
  DESCRIPTION_MAX: 500,
  QUESTION_TEXT_MAX: 300,
  ANSWER_CHOICE_MAX: 150,
  EXPLANATION_MAX: 600,
  MIN_ANSWER_CHOICES: 2,
  MAX_ANSWER_CHOICES: 4,
};

export const REPORT_REASONS = [
  "Factually incorrect",
  "Inappropriate content",
  "Duplicate question",
  "Language violation",
  "Other",
];

export const PST_OFFSET_MS = 8 * 60 * 60 * 1000;

export const DIFFICULTY_OPTIONS = Object.entries(DIFFICULTY_LABELS).map(
  ([value, label]) => ({ value, label })
);

export const SORT_OPTIONS = [
  { value: "popular", label: "Most popular" },
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
];

export const QUESTION_TIME_LIMITS = [
  { value: 20, label: "20 seconds" },
  { value: 30, label: "30 seconds" },
  { value: 45, label: "45 seconds" },
  { value: 60, label: "1 minute" },
  { value: 90, label: "1 minute 30 seconds" },
  { value: 120, label: "2 minutes" },
  { value: 180, label: "3 minutes" },
  { value: 300, label: "5 minutes" },
];

export const PLAYER_LIMIT_MIN = 2;
export const PLAYER_LIMIT_MAX = 20;
