create table if not exists quiz_history (
  id         uuid        primary key default gen_random_uuid(),
  user_id    text        not null references users(id) on delete cascade,
  session_id uuid        not null references game_sessions(id) on delete cascade,
  quiz_id    uuid        references quizzes(id) on delete set null,
  played_at  timestamptz not null default (now() at time zone 'Asia/Manila'),
  unique (user_id, session_id)
);

create index quiz_history_user_id_idx    on quiz_history (user_id);
create index quiz_history_session_id_idx on quiz_history (session_id);

-- Profile history page always queries by user ordered by recency.
create index quiz_history_user_recent_idx
  on quiz_history (user_id, played_at desc);

alter table quiz_history enable row level security;

create policy "quiz_history_select_own"
  on quiz_history
  for select
  to authenticated
  using (auth.uid()::text = user_id);

-- Written by the server at game end alongside game_results.
-- No client insert policy.