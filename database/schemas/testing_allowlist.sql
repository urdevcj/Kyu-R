create table if not exists testing_allowlist (
  user_id    text        primary key references users(id) on delete cascade,
  granted_by text        not null references users(id)   on delete restrict,
  granted_at timestamptz not null default (now() at time zone 'Asia/Manila')
);

create index testing_allowlist_granted_by_idx on testing_allowlist (granted_by);

alter table testing_allowlist enable row level security;

-- Users can check their own allowlist status.
create policy "testing_allowlist_select_own"
  on testing_allowlist
  for select
  to authenticated
  using (auth.uid()::text = user_id);

create policy "testing_allowlist_select_admin"
  on testing_allowlist
  for select
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role = 'Developer'
    )
  );

-- Only Developer can manage the allowlist.
create policy "testing_allowlist_insert_developer"
  on testing_allowlist
  for insert
  to authenticated
  with check (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role = 'Developer'
    )
  );

create policy "testing_allowlist_delete_developer"
  on testing_allowlist
  for delete
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role = 'Developer'
    )
  );