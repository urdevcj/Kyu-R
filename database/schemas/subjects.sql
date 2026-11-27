create table if not exists subjects (
  id         smallint generated always as identity primary key,
  name       text    not null unique,
  is_active  boolean not null default true,
  created_at timestamptz not null default (now() at time zone 'Asia/Manila'),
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
create policy "subjects_insert_admin"
  on subjects
  for insert
  to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );

create policy "subjects_update_admin"
  on subjects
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

create policy "subjects_delete_admin"
  on subjects
  for delete
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );