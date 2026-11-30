-- Per-device Web Push subscriptions for authenticated Kyu-R users.
create table if not exists public.notification_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  expiration_time bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notification_push_subscriptions_user_idx
  on public.notification_push_subscriptions (user_id);

alter table public.notification_push_subscriptions enable row level security;
revoke all on table public.notification_push_subscriptions from anon, authenticated;
grant all on table public.notification_push_subscriptions to service_role;
