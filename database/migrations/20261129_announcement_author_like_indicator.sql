-- Expose whether the announcement creator has liked each comment or reply.
drop function if exists public.get_announcement_comment_reaction_summary(uuid[], text);

create function public.get_announcement_comment_reaction_summary(
  p_comment_ids uuid[],
  p_user_id text
)
returns table (
  comment_id uuid,
  heart_count bigint,
  has_hearted boolean,
  author_has_hearted boolean
)
language sql
stable
set search_path = public
as $$
  select
    target.id,
    count(hearts.user_id)::bigint,
    coalesce(bool_or(hearts.user_id = p_user_id), false),
    coalesce(bool_or(hearts.user_id = announcements.created_by), false)
  from unnest(p_comment_ids) as target(id)
  join public.announcement_comments comments on comments.id = target.id
  join public.announcements announcements on announcements.id = comments.announcement_id
  left join public.announcement_comment_hearts hearts on hearts.comment_id = target.id
  group by target.id, announcements.created_by;
$$;

create or replace function public.toggle_announcement_comment_heart(
  p_comment_id uuid,
  p_user_id text
)
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_has_hearted boolean;
  v_heart_count bigint;
  v_author_id text;
begin
  perform pg_advisory_xact_lock(
    hashtextextended(p_comment_id::text || ':' || p_user_id, 0)
  );

  delete from public.announcement_comment_hearts
  where comment_id = p_comment_id and user_id = p_user_id;

  if found then
    v_has_hearted := false;
  else
    insert into public.announcement_comment_hearts (comment_id, user_id)
    values (p_comment_id, p_user_id)
    on conflict (comment_id, user_id) do nothing;
    v_has_hearted := true;
  end if;

  select announcements.created_by into v_author_id
  from public.announcement_comments comments
  join public.announcements announcements on announcements.id = comments.announcement_id
  where comments.id = p_comment_id;

  select count(*) into v_heart_count
  from public.announcement_comment_hearts
  where comment_id = p_comment_id;

  return jsonb_build_object(
    'hasHearted', v_has_hearted,
    'heartCount', v_heart_count,
    'authorHasHearted', exists (
      select 1 from public.announcement_comment_hearts
      where comment_id = p_comment_id and user_id = v_author_id
    )
  );
end;
$$;

revoke all on function public.get_announcement_comment_reaction_summary(uuid[], text) from public, anon, authenticated;
revoke all on function public.toggle_announcement_comment_heart(uuid, text) from public, anon, authenticated;
grant execute on function public.get_announcement_comment_reaction_summary(uuid[], text) to service_role;
grant execute on function public.toggle_announcement_comment_heart(uuid, text) to service_role;
