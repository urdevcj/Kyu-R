begin;

create or replace function public.admit_lan_room_player(
  p_grant_id uuid,
  p_host_id text,
  p_user_id text,
  p_max_players_per_server integer,
  p_allow_new_players boolean
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  room_grant public.lan_room_grants%rowtype;
  already_joined boolean;
  already_in_other_room boolean;
  room_player_count integer;
  server_player_count integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_host_id)::bigint);

  select *
    into room_grant
    from public.lan_room_grants
   where id = p_grant_id
     and host_id = p_host_id
     and completed_at is null
     and expires_at > now();

  if not found then
    raise exception using errcode = 'P0001', message = 'LAN_GRANT_INVALID';
  end if;

  select exists (
    select 1 from public.lan_room_players
     where grant_id = p_grant_id
       and user_id = p_user_id
       and status = 'joined'
  ) into already_joined;

  if already_joined then
    return true;
  end if;

  if not p_allow_new_players then
    raise exception using errcode = 'P0001', message = 'LAN_PLAYERS_DISABLED';
  end if;

  select exists (
    select 1
      from public.lan_room_players p
      join public.lan_room_grants g on g.id = p.grant_id
     where p.user_id = p_user_id
       and p.status = 'joined'
       and g.host_id = p_host_id
       and g.completed_at is null
       and g.expires_at > now()
       and p.grant_id <> p_grant_id
  ) into already_in_other_room;

  if already_in_other_room then
    raise exception using errcode = 'P0001', message = 'LAN_PLAYER_ALREADY_IN_ROOM';
  end if;

  select count(*)::integer
    into room_player_count
    from public.lan_room_players
   where grant_id = p_grant_id
     and status = 'joined';

  if room_player_count >= room_grant.player_limit then
    raise exception using errcode = 'P0001', message = 'LAN_ROOM_FULL';
  end if;

  select count(*)::integer
    into server_player_count
    from public.lan_room_players p
    join public.lan_room_grants g on g.id = p.grant_id
   where g.host_id = p_host_id
     and g.completed_at is null
     and g.expires_at > now()
     and p.status = 'joined';

  if server_player_count >= p_max_players_per_server then
    raise exception using errcode = 'P0001', message = 'LAN_SERVER_FULL';
  end if;

  insert into public.lan_room_players (
    grant_id, user_id, role, status, joined_at
  ) values (
    p_grant_id, p_user_id, 'player', 'joined', now()
  )
  on conflict (grant_id, user_id) do update
    set status = 'joined',
        joined_at = coalesce(public.lan_room_players.joined_at, now());

  return true;
end;
$$;

revoke all on function public.admit_lan_room_player(uuid, text, text, integer, boolean)
  from public, anon, authenticated;
grant execute on function public.admit_lan_room_player(uuid, text, text, integer, boolean)
  to service_role;

commit;
