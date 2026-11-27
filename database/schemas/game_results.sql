create table if not exists game_results (
  id             uuid        primary key default gen_random_uuid(),
  session_id     uuid        not null references game_sessions(id) on delete cascade,
  user_id        text        not null references users(id) on delete cascade,
  score          integer     not null default 0,
  correct_count  smallint    not null default 0,
  incorrect_count smallint   not null default 0,
  finish_rank    smallint,
  finished_at    timestamptz,
  created_at     timestamptz not null default (now() at time zone 'Asia/Manila'),
  unique (session_id, user_id)
);

alter table game_results
  add constraint score_non_negative        check (score >= 0),
  add constraint correct_count_non_negative check (correct_count >= 0),
  add constraint incorrect_count_non_negative check (incorrect_count >= 0),
  add constraint finish_rank_positive      check (finish_rank is null or finish_rank > 0);

create index game_results_session_id_idx on game_results (session_id);
create index game_results_user_id_idx    on game_results (user_id);

alter table game_results enable row level security;

-- Results are readable by the player who owns them and by anyone
-- in the same session (needed for the final leaderboard).
create policy "game_results_select_own"
  on game_results
  for select
  to authenticated
  using (auth.uid()::text = user_id);

create policy "game_results_select_session_participant"
  on game_results
  for select
  to authenticated
  using (
    exists (
      select 1 from game_results gr
      where gr.session_id = game_results.session_id
        and gr.user_id = auth.uid()::text
    )
  );

-- Written exclusively by the server at game end. No client insert policy.