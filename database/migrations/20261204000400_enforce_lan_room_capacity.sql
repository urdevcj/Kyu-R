begin;

drop index if exists public.lan_room_grants_room_code_uidx;
create unique index if not exists lan_room_grants_room_code_uidx
  on public.lan_room_grants(room_code)
  where room_code is not null and completed_at is null;

create or replace function public.create_lan_room_grant(
  p_grant_id uuid,
  p_host_id text,
  p_quiz_id uuid,
  p_mode public.game_mode,
  p_player_limit integer,
  p_expires_at timestamptz,
  p_max_rooms integer
)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  active_room_count integer;
begin
  if p_max_rooms < 1 or p_max_rooms > 10 then
    raise exception using errcode = '22023', message = 'Invalid LAN room capacity.';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_host_id)::bigint);

  update public.lan_room_grants
     set completed_at = now()
   where completed_at is null
     and expires_at <= now();

  select count(*)::integer
    into active_room_count
    from public.lan_room_grants
   where host_id = p_host_id
     and completed_at is null
     and expires_at > now();

  if active_room_count >= p_max_rooms then
    raise exception using errcode = 'P0001', message = 'LAN_ROOM_LIMIT_REACHED';
  end if;

  insert into public.lan_room_grants (
    id, host_id, quiz_id, mode, player_limit, expires_at
  ) values (
    p_grant_id, p_host_id, p_quiz_id, p_mode, p_player_limit, p_expires_at
  );

  return p_grant_id;
end;
$$;

revoke all on function public.create_lan_room_grant(uuid, text, uuid, public.game_mode, integer, timestamptz, integer)
  from public, anon, authenticated;
grant execute on function public.create_lan_room_grant(uuid, text, uuid, public.game_mode, integer, timestamptz, integer)
  to service_role;

commit;
