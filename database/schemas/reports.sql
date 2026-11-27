create type report_target as enum ('quiz', 'question');
create type report_status as enum ('pending', 'reviewed', 'dismissed', 'actioned');

create table if not exists reports (
  id            uuid          primary key default gen_random_uuid(),
  reporter_id   text          not null references users(id) on delete cascade,
  target_type   report_target not null,
  quiz_id       uuid          references quizzes(id)   on delete cascade,
  question_id   uuid          references questions(id) on delete cascade,
  reason        text          not null,
  status        report_status not null default 'pending',
  reviewed_by   text          references users(id) on delete set null,
  reviewed_at   timestamptz,
  created_at    timestamptz   not null default (now() at time zone 'Asia/Manila')
);

alter table reports
  add constraint reason_length check (char_length(reason) between 10 and 500),
  add constraint target_reference_consistent check (
    (target_type = 'quiz'     and quiz_id     is not null and question_id is null) or
    (target_type = 'question' and question_id is not null and quiz_id     is not null)
  );

-- A user can only report the same target once.
create unique index reports_one_per_quiz_idx
  on reports (reporter_id, quiz_id)
  where quiz_id is not null;

create unique index reports_one_per_question_idx
  on reports (reporter_id, question_id)
  where question_id is not null;

create index reports_status_idx     on reports (status) where status = 'pending';
create index reports_quiz_id_idx    on reports (quiz_id);
create index reports_question_id_idx on reports (question_id);

alter table reports enable row level security;

-- Reporters can read their own submissions.
create policy "reports_select_own"
  on reports
  for select
  to authenticated
  using (auth.uid()::text = reporter_id);

create policy "reports_insert_authenticated"
  on reports
  for insert
  to authenticated
  with check (auth.uid()::text = reporter_id);

-- Moderation queue is admin-only.
create policy "reports_select_admin"
  on reports
  for select
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );

create policy "reports_update_admin"
  on reports
  for update
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  )
  with check (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );