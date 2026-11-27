create type question_type as enum ('multiple_choice');

create table if not exists questions (
  id          uuid          primary key default gen_random_uuid(),
  quiz_id     uuid          not null references quizzes(id) on delete cascade,
  type        question_type not null default 'multiple_choice',
  text        text          not null,
  explanation text,
  difficulty  text          not null,
  position    smallint      not null,
  created_at  timestamptz   not null default (now() at time zone 'Asia/Manila'),
  updated_at  timestamptz   not null default (now() at time zone 'Asia/Manila')
);

alter table questions
  add constraint question_text_length        check (char_length(text)        between 5 and 300),
  add constraint question_explanation_length check (char_length(explanation) <= 500),
  add constraint question_difficulty_known   check (difficulty in ('Easy', 'Medium', 'Hard', 'Expert')),
  add constraint question_position_positive  check (position > 0);

-- Position must be unique within a quiz.
create unique index questions_quiz_position_idx on questions (quiz_id, position);

create index questions_quiz_id_idx on questions (quiz_id);

create trigger questions_set_updated_at
  before update on questions
  for each row
  execute function set_updated_at();

alter table questions enable row level security;

-- Readable if the parent quiz is published or the reader owns it.
create policy "questions_select_published"
  on questions
  for select
  to authenticated
  using (
    exists (
      select 1 from quizzes
      where quizzes.id = questions.quiz_id
        and quizzes.status = 'published'
    )
  );

create policy "questions_select_own"
  on questions
  for select
  to authenticated
  using (
    exists (
      select 1 from quizzes
      where quizzes.id = questions.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );

create policy "questions_insert_own"
  on questions
  for insert
  to authenticated
  with check (
    exists (
      select 1 from quizzes
      where quizzes.id = questions.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );

create policy "questions_update_own"
  on questions
  for update
  to authenticated
  using (
    exists (
      select 1 from quizzes
      where quizzes.id = questions.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  )
  with check (
    exists (
      select 1 from quizzes
      where quizzes.id = questions.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );

create policy "questions_delete_own"
  on questions
  for delete
  to authenticated
  using (
    exists (
      select 1 from quizzes
      where quizzes.id = questions.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );