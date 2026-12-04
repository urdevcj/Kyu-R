export const SocketEvents = {
  // connection lifecycle
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CONNECT_ERROR: "connect_error",

  // room — client emits
  JOIN_ROOM: "room:join",
  LAN_ROOM_CREATE: "room:create",
  LAN_ROOM_JOIN: "room:join",
  LAN_ROOM_START: "room:start",
  LAN_ROOM_LEAVE: "room:leave",
  LEAVE_ROOM: "room:leave",
  KICK_PLAYER: "lobby:kick_player",

  // room — server emits
  ROOM_JOINED: "room:joined",
  ROOM_LEFT: "room:left",
  PLAYER_JOINED: "room:player_joined",
  PLAYER_LEFT: "room:player_left",
  PLAYER_KICKED: "room:player_kicked",
  ROOM_UPDATED: "room:updated",
  HOST_CHANGED: "room:host_changed",

  // lobby — server emits
  LOBBY_STATE: "lobby:state",
  LOBBY_SETTINGS_UPDATED: "lobby:settings_updated",
  LOBBY_PLAYER_READY: "lobby:player_ready",

  // game — client emits
  GAME_START: "game:start",
  SUBMIT_ANSWER: "game:submit_answer",

  // game — server emits
  GAME_STARTING: "game:starting",
  QUESTION_START: "game:question_start",
  QUESTION_END: "game:question_ended",
  ANSWER_RECEIVED: "game:answer_received",
  ANSWER_REJECTED: "game:answer_rejected",
  LEADERBOARD_UPDATE: "game:leaderboard_update",
  GAME_FINISHED: "game:finished",
  LAN_ROOM_CREATED: "room:created",
  LAN_ROOM_JOINED: "room:joined",
  LAN_ROOM_STATE: "room:state",
  LAN_GAME_QUESTION: "game:question",
  LAN_GAME_RESUME: "game:resume",
  LAN_GAME_SCORE: "game:score",
  LAN_GAME_ANSWER_REJECTED: "game:answer-rejected",
  LAN_GAME_LEADERBOARD: "game:leaderboard",
  LAN_GAME_RESULTS_PENDING: "game:results-pending",
  LAN_GAME_RESULTS_PERSISTED: "game:results-persisted",

  // normal mode
  NORMAL_SUBMIT_ANSWER: "normal:submit_answer",
  NORMAL_ANSWER_RESULT: "normal:answer_result",
  NORMAL_NEXT_QUESTION: "normal:next_question",
  NORMAL_PLAYER_FINISHED: "normal:player_finished",

  // team clash — server emits
  TEAM_SCORE_UPDATE: "team:score_update",

  // disconnect / reconnect — client emits
  RECONNECT_ATTEMPT: "room:reconnect",

  // disconnect / reconnect — server emits
  PLAYER_DISCONNECTED: "room:player_disconnected",
  PLAYER_RECONNECTED: "room:player_reconnected",
  RECONNECT_STATE: "reconnect:state",

  // errors — server emits
  ROOM_ERROR: "room:error",
  GAME_ERROR: "game:error",
};