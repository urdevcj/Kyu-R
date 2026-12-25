-- One row per account. role is the authoritative set of assigned and inherited
-- platform roles; the Admin client renders these as individual role badges.
create table if not exists user_roles (
  user_id    text        primary key references users(id) on delete cascade,
  role       text[]      not null,
  granted_at timestamptz not null default (now()),
  granted_by text                 references users(id) on delete set null,
  constraint role_is_known check (
    cardinality(role) > 0
    and role <@ ARRAY['Developer', 'Researcher', 'Teacher', 'Student', 'Panelist']::text[]
  )
);

create index if not exists user_roles_role_gin_idx on user_roles using GIN (role);

-- A single row contains the complete role set for each account.
-- Developer => Researcher + Student.
-- Researcher => Student unless Teacher is also held.
-- Developer + Teacher and Student + Teacher are invalid.
-- Panelist requires Teacher and is capped at six accounts platform-wide.
create or replace function normalize_and_validate_user_role_set()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_role text;
  v_roles text[] := array[]::text[];
begin
  if new.role is null or cardinality(new.role) = 0 then
    raise exception 'Every account must have at least one role.';
  end if;

  foreach v_role in array new.role loop
    if v_role not in ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist') then
      raise exception 'Unknown role: %.', v_role;
    end if;
    if not (v_role = any(v_roles)) then v_roles := array_append(v_roles, v_role); end if;
  end loop;

  if 'Developer' = any(v_roles) then
    if 'Teacher' = any(v_roles) then raise exception 'Developer and Teacher roles cannot coexist.'; end if;
    v_roles := array_append(v_roles, 'Researcher');
    v_roles := array_append(v_roles, 'Student');
  elsif 'Researcher' = any(v_roles) and not ('Teacher' = any(v_roles)) then
    v_roles := array_append(v_roles, 'Student');
  end if;

  if 'Teacher' = any(v_roles) and 'Student' = any(v_roles) then
    raise exception 'Teacher and Student roles cannot coexist.';
  end if;
  if 'Panelist' = any(v_roles) and not ('Teacher' = any(v_roles)) then
    raise exception 'Panelist can only be assigned to an account that holds Teacher.';
  end if;

  select array_agg(distinct item order by item) into new.role from unnest(v_roles) as item;

  if 'Panelist' = any(new.role) then
    if tg_op = 'INSERT' then
      perform pg_advisory_xact_lock(731904221);
      if (select count(*) from public.user_roles where 'Panelist' = any(role)) >= 6 then
        raise exception 'Panelist cap reached. Maximum 6 Panelist accounts are allowed platform-wide.';
      end if;
    elsif not ('Panelist' = any(old.role)) then
      perform pg_advisory_xact_lock(731904221);
      if (select count(*) from public.user_roles where 'Panelist' = any(role)) >= 6 then
        raise exception 'Panelist cap reached. Maximum 6 Panelist accounts are allowed platform-wide.';
      end if;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists user_roles_validate_role_set on user_roles;
create trigger user_roles_validate_role_set
before insert or update of role on user_roles
for each row execute function normalize_and_validate_user_role_set();

revoke all on function normalize_and_validate_user_role_set() from public, anon, authenticated;

alter table user_roles enable row level security;
drop policy if exists "user_roles_select_own" on user_roles;
create policy "user_roles_select_own"
  on user_roles for select to authenticated
  using (auth.uid()::text = user_id);

-- Role writes are server-only and must go through the transactional RPCs.
