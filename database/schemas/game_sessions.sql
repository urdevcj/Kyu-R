create type game_mode      as enum ('rush', 'normal');
create type session_status as enum ('waiting', 'in_progress', 'completed', 'abandoned');

create table if not exists game_sessions (
  id             uuid           primary key default gen_random_uuid(),
  room_code      text           not null unique,
  host_id        text           not null references users(id) on delete restrict,
  quiz_id        uuid           references quizzes(id) on delete set null,
  mode           game_mode      not null,
  status         session_status not null default 'waiting',
  is_public      boolean        not null default true,
  player_limit   smallint       not null default 10,
  question_count smallint       not null,
  started_at     timestamptz,
  ended_at       timestamptz,
  created_at     timestamptz    not null default (now())
);

alter table game_sessions
  add constraint room_code_format       check (room_code ~ '^[0-9]{6}$'),
  add constraint player_limit_range     check (player_limit between 2 and 50),
  add constraint question_count_positive check (question_count > 0),
  add constraint ended_after_started    check (
    ended_at is null or started_at is null or ended_at >= started_at
  );

create index game_sessions_host_id_idx   on game_sessions (host_id);
create index game_sessions_room_code_idx on game_sessions (room_code);

-- Quick Join only surfaces waiting public rooms.
create index game_sessions_quickjoin_idx
  on game_sessions (created_at desc)
  where status = 'waiting' and is_public = true;

alter table game_sessions enable row level security;

-- Session details and room codes are served through the API, not directly
-- to authenticated browser clients. No client SELECT policy is defined.

-- host_id uses on delete restrict — a host account deletion should not
-- silently wipe session history.