-- Records every question selected for a game session, including Smart Random
-- and multi-quiz sessions where game_sessions.quiz_id is null.
create table if not exists game_session_questions (
  session_id  uuid not null references game_sessions(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  position    smallint not null check (position > 0),
  primary key (session_id, question_id),
  unique (session_id, position)
);

create index if not exists game_session_questions_question_id_idx
  on game_session_questions (question_id);

alter table game_session_questions enable row level security;

-- Server-only writes and reads use the service role. No client policies.
