alter table public.announcements
  add column if not exists comments_disabled boolean not null default false;

comment on column public.announcements.comments_disabled is
  'When true, prevents users from adding comments or replies while preserving existing discussion history.';
