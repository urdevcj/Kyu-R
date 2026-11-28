create table if not exists subjects (
  id         smallint generated always as identity primary key,
  name       text    not null unique,
  is_active  boolean not null default true,
  created_at timestamptz not null default (now()),
  created_by text references users(id) on delete set null
);

alter table subjects
  add constraint subject_name_length check (char_length(name) between 2 and 80);

alter table subjects enable row level security;

create policy "subjects_select_authenticated"
  on subjects
  for select
  to authenticated
  using (true);

-- Only admins can create or modify subjects. Quiz creators select from
-- this list; they never define their own.


