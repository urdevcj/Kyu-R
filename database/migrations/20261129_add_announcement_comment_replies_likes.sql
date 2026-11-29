-- Threaded replies and per-comment likes for announcement discussions.
alter table public.announcement_comments
  add column if not exists parent_comment_id uuid
  references public.announcement_comments(id) on delete cascade;

create index if not exists announcement_comments_parent_idx
  on public.announcement_comments (announcement_id, parent_comment_id, created_at);

create table if not exists public.announcement_comment_hearts (
  comment_id uuid not null references public.announcement_comments(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create index if not exists announcement_comment_hearts_user_idx
  on public.announcement_comment_hearts (user_id, comment_id);

alter table public.announcement_comment_hearts enable row level security;
revoke all on table public.announcement_comment_hearts from anon, authenticated;
grant all on table public.announcement_comment_hearts to service_role;

create or replace function public.get_announcement_comment_reaction_summary(
  p_comment_ids uuid[],
  p_user_id text
)
returns table (
  comment_id uuid,
  heart_count bigint,
  has_hearted boolean
)
language sql
stable
set search_path = public
as $$
  select
    target.id,
    count(hearts.user_id)::bigint,
    coalesce(bool_or(hearts.user_id = p_user_id), false)
  from unnest(p_comment_ids) as target(id)
  left join public.announcement_comment_hearts hearts
    on hearts.comment_id = target.id
  group by target.id;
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

  select count(*) into v_heart_count
  from public.announcement_comment_hearts
  where comment_id = p_comment_id;

  return jsonb_build_object(
    'hasHearted', v_has_hearted,
    'heartCount', v_heart_count
  );
end;
$$;

revoke all on function public.get_announcement_comment_reaction_summary(uuid[], text) from public, anon, authenticated;
revoke all on function public.toggle_announcement_comment_heart(uuid, text) from public, anon, authenticated;
grant execute on function public.get_announcement_comment_reaction_summary(uuid[], text) to service_role;
grant execute on function public.toggle_announcement_comment_heart(uuid, text) to service_role;
