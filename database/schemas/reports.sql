create type report_target as enum ('quiz', 'question', 'comment');
create type report_status as enum ('pending', 'reviewed', 'dismissed', 'actioned');

create table if not exists reports (
  id            uuid          primary key default gen_random_uuid(),
  reporter_id   text          not null references users(id) on delete cascade,
  target_type   report_target not null,
  quiz_id       uuid          references quizzes(id)   on delete cascade,
  question_id   uuid          references questions(id) on delete cascade,
  announcement_id uuid        references announcements(id) on delete cascade,
  comment_id    uuid          references announcement_comments(id) on delete cascade,
  reason        text          not null,
  status        report_status not null default 'pending',
  reviewed_by   text          references users(id) on delete set null,
  reviewed_at   timestamptz,
  created_at    timestamptz   not null default (now())
);

alter table reports
  add constraint reason_length check (char_length(reason) between 10 and 500),
  add constraint target_reference_consistent check (
    (target_type = 'quiz'
      and quiz_id is not null and question_id is null
      and announcement_id is null and comment_id is null)
    or
    (target_type = 'question'
      and quiz_id is not null and question_id is not null
      and announcement_id is null and comment_id is null)
    or
    (target_type = 'comment'
      and quiz_id is null and question_id is null
      and announcement_id is not null and comment_id is not null)
  );

-- A user can only report the same target once.
create unique index reports_one_per_quiz_idx
  on reports (reporter_id, quiz_id)
  where target_type = 'quiz' and quiz_id is not null;

create unique index reports_one_per_question_idx
  on reports (reporter_id, question_id)
  where question_id is not null;

create index reports_status_idx     on reports (status) where status = 'pending';
create index reports_quiz_id_idx    on reports (quiz_id);
create index reports_question_id_idx on reports (question_id);
create unique index reports_one_per_comment_idx on reports (reporter_id, comment_id) where target_type = 'comment' and comment_id is not null;
create index reports_announcement_id_idx on reports (announcement_id);
create index reports_comment_id_idx on reports (comment_id);

alter table reports enable row level security;

-- Reporters can read their own submissions.
create policy "reports_select_own"
  on reports
  for select
  to authenticated
  using (auth.uid()::text = reporter_id);

-- Report creation is handled by the validated server API.
-- Moderation queue is admin-only.
create policy "reports_select_admin"
  on reports
  for select
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role && ARRAY['Developer', 'Researcher']::text[]
    )
  );

