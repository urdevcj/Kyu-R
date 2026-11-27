create table if not exists admin_settings (
  key         text        primary key,
  value       jsonb       not null,
  updated_by  text        references users(id) on delete set null,
  updated_at  timestamptz not null default (now() at time zone 'Asia/Manila')
);

-- Seed the required settings rows. These are the only rows that will
-- ever exist in this table.
insert into admin_settings (key, value) values
  ('room_caps', jsonb_build_object(
    'student', 5,
    'teacher', 10
  )),
  ('scheduled_access', jsonb_build_object(
    'enabled',    false,
    'scope',      null,
    'start_time', null,
    'end_time',   null
  )),
  ('final_defense_mode', jsonb_build_object(
    'enabled', false
  ));

create trigger admin_settings_set_updated_at
  before update on admin_settings
  for each row
  execute function set_updated_at();

alter table admin_settings enable row level security;

-- Researcher and Developer can read all settings.
create policy "admin_settings_select_admin"
  on admin_settings
  for select
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role in ('Developer', 'Researcher')
    )
  );

-- Only Developer can update settings.
create policy "admin_settings_update_developer"
  on admin_settings
  for update
  to authenticated
  using (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role = 'Developer'
    )
  )
  with check (
    exists (
      select 1 from user_roles
      where user_id = auth.uid()::text
        and role = 'Developer'
    )
  );

-- No insert or delete policies. Rows are seeded once and never added
-- or removed at runtime.