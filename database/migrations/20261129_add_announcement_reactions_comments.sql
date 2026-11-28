-- Reactions and comments for published announcements.
-- The API uses the Supabase service role; end users never access these tables directly.

create table if not exists public.announcement_hearts (
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);

create index if not exists announcement_hearts_user_idx
  on public.announcement_hearts (user_id, announcement_id);

create table if not exists public.announcement_comments (
  id uuid primary key default gen_random_uuid(),
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  user_id text not null references public.users(id) on delete cascade,
  body varchar(2000) not null,
  created_at timestamptz not null default now(),
  constraint announcement_comments_body_not_blank check (char_length(btrim(body)) > 0)
);

create index if not exists announcement_comments_feed_idx
  on public.announcement_comments (announcement_id, created_at desc);

alter table public.announcement_hearts enable row level security;
alter table public.announcement_comments enable row level security;

-- Aggregate counts and the current user's reaction in one round trip.
create or replace function public.get_announcement_social_summary(
  p_announcement_ids uuid[],
  p_user_id text
)
returns table (
  announcement_id uuid,
  heart_count bigint,
  comment_count bigint,
  has_hearted boolean
)
language sql
stable
set search_path = public
as $$
  select
    target.id,
    count(distinct hearts.user_id)::bigint,
    count(distinct comments.id)::bigint,
    coalesce(bool_or(hearts.user_id = p_user_id), false)
  from unnest(p_announcement_ids) as target(id)
  left join public.announcement_hearts hearts
    on hearts.announcement_id = target.id
  left join public.announcement_comments comments
    on comments.announcement_id = target.id
  group by target.id;
$$;

-- Atomic toggle prevents duplicate hearts under rapid or concurrent requests.
create or replace function public.toggle_announcement_heart(
  p_announcement_id uuid,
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
  -- Serialize toggles for this exact user/announcement pair so two rapid
  -- requests behave as two ordered toggles rather than a duplicate insert.
  perform pg_advisory_xact_lock(
    hashtextextended(p_announcement_id::text || ':' || p_user_id, 0)
  );

  delete from public.announcement_hearts
  where announcement_id = p_announcement_id
    and user_id = p_user_id;

  if found then
    v_has_hearted := false;
  else
    insert into public.announcement_hearts (announcement_id, user_id)
    values (p_announcement_id, p_user_id)
    on conflict (announcement_id, user_id) do nothing;
    v_has_hearted := true;
  end if;

  select count(*) into v_heart_count
  from public.announcement_hearts
  where announcement_id = p_announcement_id;

  return jsonb_build_object(
    'hasHearted', v_has_hearted,
    'heartCount', v_heart_count
  );
end;
$$;


-- Keep reaction/comment data accessible only through the authenticated backend.
revoke all on table public.announcement_hearts from anon, authenticated;
revoke all on table public.announcement_comments from anon, authenticated;
grant all on table public.announcement_hearts to service_role;
grant all on table public.announcement_comments to service_role;

revoke all on function public.get_announcement_social_summary(uuid[], text) from public, anon, authenticated;
revoke all on function public.toggle_announcement_heart(uuid, text) from public, anon, authenticated;
grant execute on function public.get_announcement_social_summary(uuid[], text) to service_role;
grant execute on function public.toggle_announcement_heart(uuid, text) to service_role;
