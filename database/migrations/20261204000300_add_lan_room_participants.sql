begin;

create table if not exists public.lan_room_players (
  grant_id uuid not null references public.lan_room_grants(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  role text not null check (role in ('host', 'player')),
  status text not null default 'pending' check (status in ('pending', 'joined')),
  joined_at timestamptz,
  primary key (grant_id, user_id)
);

create index if not exists lan_room_players_user_id_idx
  on public.lan_room_players(user_id);

alter table public.lan_room_players enable row level security;
revoke all on public.lan_room_players from anon, authenticated;
grant select, insert, update, delete on public.lan_room_players to service_role;

commit;
