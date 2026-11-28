create table if not exists game_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references game_sessions(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  selected_choice_id uuid references answer_choices(id) on delete set null,
  is_correct boolean not null default false,
  answered_at timestamptz not null default now(),
  unique (session_id, user_id, question_id)
);

create index if not exists game_answers_user_session_idx on game_answers (user_id, session_id);
alter table game_answers enable row level security;
