create table if not exists quiz_languages (
  quiz_id     uuid     not null references quizzes(id)   on delete cascade,
  language_id smallint not null references languages(id) on delete restrict,
  primary key (quiz_id, language_id)
);

create index quiz_languages_quiz_id_idx     on quiz_languages (quiz_id);
create index quiz_languages_language_id_idx on quiz_languages (language_id);

alter table quiz_languages enable row level security;

create policy "quiz_languages_select_authenticated"
  on quiz_languages
  for select
  to authenticated
  using (true);

create policy "quiz_languages_insert_own"
  on quiz_languages
  for insert
  to authenticated
  with check (
    exists (
      select 1 from quizzes
      where quizzes.id = quiz_languages.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );

create policy "quiz_languages_delete_own"
  on quiz_languages
  for delete
  to authenticated
  using (
    exists (
      select 1 from quizzes
      where quizzes.id = quiz_languages.quiz_id
        and quizzes.owner_id = auth.uid()::text
    )
  );