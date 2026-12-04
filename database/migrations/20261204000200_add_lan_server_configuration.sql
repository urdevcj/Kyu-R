begin;

create table if not exists public.lan_server_config (
  id smallint primary key default 1 check (id = 1),
  max_rooms smallint not null default 2 check (max_rooms between 1 and 10),
  max_players_per_room smallint not null default 20 check (max_players_per_room between 2 and 20),
  max_players_per_server smallint not null default 40 check (max_players_per_server between 2 and 200),
  allow_new_rooms boolean not null default true,
  allow_new_players boolean not null default true,
  updated_by text references public.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint lan_server_config_capacity_check
    check (max_players_per_server <= max_rooms * max_players_per_room)
);

alter table public.lan_room_grants
  drop constraint if exists lan_room_grants_player_limit_check;

alter table public.lan_room_grants
  add constraint lan_room_grants_player_limit_check
  check (player_limit between 2 and 20);

insert into public.lan_server_config (id)
values (1)
on conflict (id) do nothing;

alter table public.lan_server_config enable row level security;
revoke all on public.lan_server_config from anon, authenticated;
grant select, insert, update on public.lan_server_config to service_role;

commit;
