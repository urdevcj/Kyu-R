-- Roles reference table.
-- Stores the four exact role strings the platform recognizes.
-- Casing is enforced at the application layer (server/utils/roles.js).
-- New rows are never inserted at runtime — this is seeded once and treated
-- as a read-only lookup by all application code.

create table if not exists roles (
  id    smallint generated always as identity primary key,
  name  text     not null unique
);

-- Prevents any application role from inserting or deleting rows.
-- Only a superuser or service role key can modify this table directly.
alter table roles enable row level security;

create policy "roles_select_authenticated"
  on roles
  for select
  to authenticated
  using (true);

-- No insert, update, or delete policies are defined.
-- Application code never writes to this table after seeding.

comment on table  roles      is 'Reference table for the four platform roles. Treated as read-only after initial seed.';
comment on column roles.id   is 'Internal surrogate key. Not used for role identity — use name instead.';
comment on column roles.name is 'Exact role string: Developer, Researcher, Teacher, or Student. Casing is enforced.';