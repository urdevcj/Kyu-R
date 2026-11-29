-- Add account-level profile visibility preference.
-- Existing users remain public to preserve current profile discovery behavior.

alter table public.users
  add column if not exists profile_visibility text not null default 'public';

alter table public.users
  drop constraint if exists users_profile_visibility_check;

alter table public.users
  add constraint users_profile_visibility_check
  check (profile_visibility in ('public', 'private'));

comment on column public.users.profile_visibility is
  'Controls whether this account appears in user search and public profile lookups.';

-- Respect profile visibility for direct authenticated Supabase reads too.
drop policy if exists "users_select_authenticated" on public.users;

create policy "users_select_authenticated"
  on public.users
  for select
  to authenticated
  using (
    profile_visibility = 'public'
    or auth.uid()::text = id
  );
