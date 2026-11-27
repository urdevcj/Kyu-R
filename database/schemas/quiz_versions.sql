create table if not exists quiz_versions (
  id          uuid        primary key default gen_random_uuid(),
  quiz_id     uuid        not null references quizzes(id) on delete cascade,
  version_num smallint    not null,
  snapshot    jsonb       not null,
  saved_by    text        not null references users(id) on delete restrict,
  saved_at    timestamptz not null default (now() at time zone 'Asia/Manila'),
  unique (quiz_id, version_num)
);

alter table quiz_versions
  add constraint version_num_positive check (version_num > 0);

-- Only the 10 most recent versions are kept per quiz. Older ones are
-- pruned by the application after each new version is inserted.
create index quiz_versions_quiz_id_idx on quiz_versions (quiz_id, version_num desc);

alter table quiz_versions enable row level security;

create policy "quiz_versions_select_participant"
  on quiz_versions
  for select
  to authenticated
  using (
    exists (
      select 1 from quizzes
      where quizzes.id = quiz_versions.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
    or exists (
      select 1 from quiz_collaborators
      where quiz_collaborators.quiz_id = quiz_versions.quiz_id
        and quiz_collaborators.user_id = auth.uid()::text
    )
  );

-- Version rows are written server-side on every quiz save.
-- No client insert policy.