create table if not exists languages (
  id         smallint    generated always as identity primary key,
  name       text        not null unique,
  is_active  boolean     not null default true,
  created_at timestamptz not null default (now() at time zone 'Asia/Manila'),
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
create policy "languages_insert_admin"
  on languages
  for insert
  to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );

create policy "languages_update_admin"
  on languages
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

create policy "languages_delete_admin"
  on languages
  for delete
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );