-- Platform announcements published by Developer and Researcher accounts.
-- The backend uses the Supabase service role; end users read through the
-- authenticated API, which filters announcements by their Student/Teacher role.

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title varchar(120) not null,
  body text not null,
  audience text not null default 'all'
    check (audience in ('all', 'students', 'teachers')),
  status text not null default 'draft'
    check (status in ('draft', 'published', 'archived')),
  is_pinned boolean not null default false,
  published_at timestamptz,
  expires_at timestamptz,
  created_by text references public.users(id) on delete set null,
  updated_by text references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint announcements_title_not_blank check (char_length(btrim(title)) >= 3),
  constraint announcements_body_not_blank check (char_length(btrim(body)) > 0),
  constraint announcements_expiry_after_creation check (
    expires_at is null or expires_at > created_at
  )
);

create index if not exists announcements_feed_idx
  on public.announcements (status, audience, published_at desc);

create index if not exists announcements_pinned_idx
  on public.announcements (is_pinned desc, published_at desc)
  where status = 'published';

create or replace function public.set_announcements_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists announcements_set_updated_at on public.announcements;
create trigger announcements_set_updated_at
  before update on public.announcements
  for each row
  execute function public.set_announcements_updated_at();

alter table public.announcements enable row level security;

-- No direct client policies are added. All access is mediated by the API,
-- and admin mutations are restricted by the Developer/Researcher API guard.
