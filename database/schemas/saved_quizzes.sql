create table if not exists saved_quizzes (
  user_id    text        not null references users(id)   on delete cascade,
  quiz_id    uuid        not null references quizzes(id) on delete cascade,
  saved_at   timestamptz not null default (now() at time zone 'Asia/Manila'),
  primary key (user_id, quiz_id)
);

create index saved_quizzes_user_id_idx on saved_quizzes (user_id);

alter table saved_quizzes enable row level security;

create policy "saved_quizzes_select_own"
  on saved_quizzes
  for select
  to authenticated
  using (auth.uid()::text = user_id);

create policy "saved_quizzes_insert_own"
  on saved_quizzes
  for insert
  to authenticated
  with check (auth.uid()::text = user_id);

create policy "saved_quizzes_delete_own"
  on saved_quizzes
  for delete
  to authenticated
  using (auth.uid()::text = user_id);