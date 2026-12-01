-- Optional researcher-provided name, separate from the linked Kyu-R account display name.
-- Public disclosure is opt-in and defaults to private.
alter table public.researcher_profiles
  add column if not exists full_name varchar(120),
  add column if not exists full_name_public boolean not null default false;

alter table public.researcher_profiles
  add constraint researcher_profiles_full_name_length
  check (full_name is null or char_length(full_name) <= 120);
