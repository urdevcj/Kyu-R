begin;

create table if not exists public.lan_room_grants (
  id uuid primary key,
  host_id text not null references public.users(id) on delete cascade,
  quiz_id uuid not null references public.quizzes(id) on delete restrict,
  mode public.game_mode not null,
  player_limit smallint not null check (player_limit between 2 and 50),
  expires_at timestamptz not null,
  room_code text check (room_code is null or room_code ~ '^[0-9]{6}$'),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index if not exists lan_room_grants_room_code_uidx
  on public.lan_room_grants(room_code) where room_code is not null;

create index if not exists lan_room_grants_host_expiry_idx
  on public.lan_room_grants(host_id, expires_at desc);

alter table public.lan_room_grants enable row level security;
grant select, insert, update on public.lan_room_grants to service_role;

alter table public.game_sessions
  add column if not exists lan_result_id uuid;

alter table public.lan_room_grants
  add column if not exists result_id uuid;

create unique index if not exists lan_room_grants_result_id_uidx
  on public.lan_room_grants(result_id) where result_id is not null;

create unique index if not exists game_sessions_lan_result_id_uidx
  on public.game_sessions(lan_result_id)
  where lan_result_id is not null;

commit;
