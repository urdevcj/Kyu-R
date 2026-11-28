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


