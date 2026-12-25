create table if not exists admin_settings (
  key         text        primary key,
  value       jsonb       not null,
  updated_by  text        references users(id) on delete set null,
  updated_at  timestamptz not null default (now())
);

-- Seed the required settings rows. These are the only rows that will
-- ever exist in this table.
insert into admin_settings (key, value) values
  ('room_caps', jsonb_build_object(
    'student', 5,
    'teacher', 10
  )),
  ('room_question_minimum', jsonb_build_object(
    'minimum', 50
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
        and role && ARRAY['Developer', 'Researcher']::text[]
    )
  );

-- Only Developer can update settings.

-- No insert or delete policies. Rows are seeded once and never added
-- or removed at runtime.