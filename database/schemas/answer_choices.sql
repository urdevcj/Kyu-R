create table if not exists answer_choices (
  id          uuid        primary key default gen_random_uuid(),
  question_id uuid        not null references questions(id) on delete cascade,
  text        text        not null,
  is_correct  boolean     not null default false,
  position    smallint    not null,
  created_at  timestamptz not null default (now()),
  updated_at  timestamptz not null default (now())
);

alter table answer_choices
  add constraint choice_text_length      check (char_length(text) between 1 and 200),
  add constraint choice_position_positive check (position > 0);

-- Position must be unique within a question.
create unique index answer_choices_question_position_idx on answer_choices (question_id, position);

create index answer_choices_question_id_idx on answer_choices (question_id);

-- Exactly one correct answer per question. Enforced here as a hard
-- guarantee; validation service checks this before any write reaches
-- the database.
create unique index answer_choices_one_correct_idx
  on answer_choices (question_id)
  where is_correct = true;

create trigger answer_choices_set_updated_at
  before update on answer_choices
  for each row
  execute function set_updated_at();

alter table answer_choices enable row level security;

-- Published answer choices are delivered by the API, which strips answer keys.
create policy "answer_choices_select_own"
  on answer_choices
  for select
  to authenticated
  using (
    exists (
      select 1 from questions q
      join quizzes qz on qz.id = q.quiz_id
      where q.id = answer_choices.question_id
        and qz.owner_id = auth.uid()::text
    )
  );



