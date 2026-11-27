-- Users table.
-- Stores account identity and profile data for every registered user.
-- The id column mirrors the Firebase Auth UID so both systems share
-- the same identity key without a separate mapping table.

create table if not exists users (
  id           text        primary key,
  email        text        not null unique,
  username     text        not null unique,
  display_name text        not null,
  avatar_url   text,
  bio          text,
  created_at   timestamptz not null default (now() at time zone 'Asia/Manila'),
  updated_at   timestamptz not null default (now() at time zone 'Asia/Manila')
);

-- Keeps updated_at current on every row modification.
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now() at time zone 'Asia/Manila';
  return new;
end;
$$;

create trigger users_set_updated_at
  before update on users
  for each row
  execute function set_updated_at();

-- Length constraints applied at the database level as a second line of
-- defense. The application layer (Zod schemas) enforces these first.
alter table users
  add constraint username_length     check (char_length(username)     between 3 and 30),
  add constraint display_name_length check (char_length(display_name) between 1 and 50),
  add constraint bio_length          check (char_length(bio)          <= 160);

-- Username must contain only letters, digits, underscores, and hyphens.
alter table users
  add constraint username_format check (username ~ '^[a-zA-Z0-9_\-]+$');

alter table users enable row level security;

-- Users can read any profile (needed for quiz library, leaderboards, etc.)
create policy "users_select_authenticated"
  on users
  for select
  to authenticated
  using (true);

-- Users can only update their own row.
create policy "users_update_own"
  on users
  for update
  to authenticated
  using (auth.uid()::text = id)
  with check (auth.uid()::text = id);

-- Insert is handled server-side during registration, not by the client.
-- No client-facing insert policy is defined.

comment on table  users              is 'Registered user accounts. id matches the Firebase Auth UID.';
comment on column users.id           is 'Firebase Auth UID. Used as the shared identity key across both systems.';
comment on column users.email        is 'Account email. Synced from Firebase Auth at registration.';
comment on column users.username     is 'Unique public handle. 3–30 characters, alphanumeric plus underscore and hyphen.';
comment on column users.display_name is 'Public display name shown in lobbies, leaderboards, and profiles.';
comment on column users.avatar_url   is 'URL to the user profile image. Null if not set.';
comment on column users.bio          is 'Short optional profile bio. Max 160 characters.';
comment on column users.created_at   is 'Account creation time in Philippine Standard Time (UTC+8).';
comment on column users.updated_at   is 'Last profile update time in Philippine Standard Time (UTC+8). Auto-updated by trigger.';