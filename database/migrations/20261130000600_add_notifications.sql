-- In-app notifications for published announcements and announcement replies.
-- All notification writes happen inside database triggers so they cannot be
-- skipped by an API code path and remain atomic with the source event.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_user_id text not null references public.users(id) on delete cascade,
  actor_user_id text references public.users(id) on delete set null,
  type text not null check (type in ('announcement', 'reply')),
  announcement_id uuid references public.announcements(id) on delete set null,
  comment_id uuid references public.announcement_comments(id) on delete set null,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint notifications_announcement_target check (
    (type = 'announcement' and announcement_id is not null and comment_id is null)
    or (type = 'reply' and announcement_id is not null and comment_id is not null)
  )
);

create index if not exists notifications_recipient_feed_idx
  on public.notifications (recipient_user_id, created_at desc, id desc);

create index if not exists notifications_unread_idx
  on public.notifications (recipient_user_id, type, created_at desc)
  where read_at is null;

create unique index if not exists notifications_reply_dedupe_idx
  on public.notifications (recipient_user_id, comment_id)
  where type = 'reply' and comment_id is not null;

create unique index if not exists notifications_announcement_dedupe_idx
  on public.notifications (recipient_user_id, announcement_id)
  where type = 'announcement' and announcement_id is not null;

alter table public.notifications enable row level security;
revoke all on table public.notifications from anon, authenticated;
grant all on table public.notifications to service_role;

create or replace function public.notify_announcement_published()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'published'
     and new.published_at is not null
     and new.published_at <= now()
     and (tg_op = 'INSERT' or old.status is distinct from 'published') then
    insert into public.notifications (
      recipient_user_id, actor_user_id, type, announcement_id, message
    )
    select distinct
      ur.user_id,
      new.updated_by,
      'announcement',
      new.id,
      new.title
    from public.user_roles ur
    where (
      new.audience = 'all'
      and ur.role in ('Student', 'Teacher', 'Developer', 'Researcher')
    ) or (
      new.audience = 'students'
      and ur.role in ('Student', 'Developer', 'Researcher')
    ) or (
      new.audience = 'teachers'
      and ur.role in ('Teacher', 'Developer', 'Researcher')
    )
    on conflict (recipient_user_id, announcement_id)
      where type = 'announcement' and announcement_id is not null
      do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists announcements_notify_published on public.announcements;
create trigger announcements_notify_published
  after insert or update of status on public.announcements
  for each row execute function public.notify_announcement_published();

create or replace function public.notify_announcement_comment_reply()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  parent_author text;
begin
  if new.parent_comment_id is null then
    return new;
  end if;

  select user_id into parent_author
  from public.announcement_comments
  where id = new.parent_comment_id
    and announcement_id = new.announcement_id
    and deleted_at is null;

  if parent_author is not null and parent_author <> new.user_id then
    insert into public.notifications (
      recipient_user_id, actor_user_id, type, announcement_id, comment_id, message
    )
    values (
      parent_author,
      new.user_id,
      'reply',
      new.announcement_id,
      new.id,
      left(btrim(new.body), 180)
    )
    on conflict (recipient_user_id, comment_id)
      where type = 'reply' and comment_id is not null
      do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists announcement_comments_notify_reply on public.announcement_comments;
create trigger announcement_comments_notify_reply
  after insert on public.announcement_comments
  for each row execute function public.notify_announcement_comment_reply();

revoke all on function public.notify_announcement_published() from public, anon, authenticated;
revoke all on function public.notify_announcement_comment_reply() from public, anon, authenticated;
