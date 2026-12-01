-- Researcher directory profiles. Account identity remains owned by public.users
-- and can only be changed through the existing Profile Settings workflow.
create table if not exists public.researcher_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id text not null unique references public.users(id) on delete cascade,
  slug varchar(80) not null unique,
  role varchar(120) not null,
  summary varchar(500) not null,
  fields jsonb not null default '[]'::jsonb,
  contributions jsonb not null default '[]'::jsonb,
  biography text,
  interests jsonb not null default '[]'::jsonb,
  expertise jsonb not null default '[]'::jsonb,
  methodology text,
  projects jsonb not null default '[]'::jsonb,
  publications jsonb not null default '[]'::jsonb,
  education jsonb not null default '[]'::jsonb,
  affiliations jsonb not null default '[]'::jsonb,
  awards jsonb not null default '[]'::jsonb,
  links jsonb not null default '[]'::jsonb,
  custom_sections jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_by text references public.users(id) on delete set null,
  updated_by text references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint researcher_profiles_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint researcher_profiles_role_not_blank check (char_length(btrim(role)) > 0),
  constraint researcher_profiles_summary_not_blank check (char_length(btrim(summary)) > 0),
  constraint researcher_profiles_fields_array check (jsonb_typeof(fields) = 'array'),
  constraint researcher_profiles_contributions_array check (jsonb_typeof(contributions) = 'array')
);

create index if not exists researcher_profiles_public_order_idx
  on public.researcher_profiles (featured desc, sort_order asc, created_at asc)
  where published = true;

create or replace function public.set_researcher_profiles_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists researcher_profiles_set_updated_at on public.researcher_profiles;
create trigger researcher_profiles_set_updated_at
  before update on public.researcher_profiles
  for each row execute function public.set_researcher_profiles_updated_at();

alter table public.researcher_profiles enable row level security;
-- No direct client policies. Reads and writes are mediated by the API.
