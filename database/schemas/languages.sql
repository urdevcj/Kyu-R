create table if not exists languages (
  id         smallint    generated always as identity primary key,
  name       text        not null unique,
  is_active  boolean     not null default true,
  created_at timestamptz not null default (now()),
  created_by text        references users(id) on delete set null
);

alter table languages
  add constraint language_name_length check (char_length(name) between 2 and 50);

alter table languages enable row level security;

create policy "languages_select_authenticated"
  on languages
  for select
  to authenticated
  using (true);

-- Same admin-only write pattern as subjects.


