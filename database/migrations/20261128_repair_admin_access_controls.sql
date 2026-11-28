-- Repair the database prerequisites for Final Defense administration.
-- Safe to run more than once. Uses the backend service_role key for API writes.

begin;

-- user_roles.role references roles.name. The Panelist role must exist there
-- before the application can assign it to a Teacher account.
insert into public.roles (name)
values ('Panelist')
on conflict (name) do nothing;

-- Older installations may have the original four-role CHECK constraint.
-- Replace it so Panelist assignments are accepted alongside the FK above.
alter table public.user_roles
  drop constraint if exists role_is_known;

alter table public.user_roles
  add constraint role_is_known
  check (role in ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist'));

-- Ensure the settings table and required rows exist. Existing values are
-- deliberately preserved so this migration never resets live configuration.
create table if not exists public.admin_settings (
  key         text primary key,
  value       jsonb not null,
  updated_by  text references public.users(id) on delete set null,
  updated_at  timestamptz not null default now()
);

insert into public.admin_settings (key, value)
values
  ('room_caps', jsonb_build_object('student', 5, 'teacher', 10)),
  ('scheduled_access', jsonb_build_object(
    'enabled', false, 'scope', null, 'start_time', null, 'end_time', null
  )),
  ('final_defense_mode', jsonb_build_object('enabled', false))
on conflict (key) do nothing;

-- Ensure the allowlist table exists for the admin endpoints.
create table if not exists public.testing_allowlist (
  user_id    text primary key references public.users(id) on delete cascade,
  granted_by text not null references public.users(id) on delete restrict,
  granted_at timestamptz not null default now()
);

create index if not exists testing_allowlist_granted_by_idx
  on public.testing_allowlist (granted_by);

alter table public.admin_settings enable row level security;
alter table public.testing_allowlist enable row level security;

-- The Express API authenticates and authorizes requests before using the
-- Supabase service-role key. Restore the required backend table privileges.
grant usage on schema public to service_role;
grant all privileges on public.roles to service_role;
grant all privileges on public.user_roles to service_role;
grant all privileges on public.admin_settings to service_role;
grant all privileges on public.testing_allowlist to service_role;

commit;

notify pgrst, 'reload schema';
