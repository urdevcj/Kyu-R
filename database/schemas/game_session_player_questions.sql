create table if not exists game_session_player_questions (
  session_id uuid not null references game_sessions(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  question_id uuid not null references questions(id) on delete restrict,
  position smallint not null check (position > 0),
  primary key (session_id, user_id, question_id),
  unique (session_id, user_id, position)
);

create index if not exists game_session_player_questions_user_order_idx
  on game_session_player_questions (session_id, user_id, position);

alter table game_session_player_questions enable row level security;

-- Server-only access through the service role.
revoke all on table game_session_player_questions from public, anon, authenticated;
grant select, insert, update on table game_session_player_questions to service_role;
