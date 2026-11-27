create table if not exists user_roles (
  user_id    text        not null references users(id)  on delete cascade,
  role       text        not null references roles(name) on delete restrict,
  granted_at timestamptz not null default (now() at time zone 'Asia/Manila'),
  granted_by text                 references users(id)  on delete set null,
  primary key (user_id, role)
);

alter table user_roles
  add constraint role_is_known check (
    role in ('Developer', 'Researcher', 'Teacher', 'Student', 'Panelist')
  );

-- Student and Teacher cannot coexist. Application layer enforces this first;
-- trigger is the hard guarantee.
create or replace function enforce_student_teacher_exclusion()
returns trigger
language plpgsql
as $$
begin
  if new.role = 'Student' and exists (
    select 1 from user_roles
    where user_id = new.user_id and role = 'Teacher'
  ) then
    raise exception 'Cannot assign Student to an account that already holds Teacher.';
  end if;

  if new.role = 'Teacher' and exists (
    select 1 from user_roles
    where user_id = new.user_id and role = 'Student'
  ) then
    raise exception 'Cannot assign Teacher to an account that already holds Student.';
  end if;

  return new;
end;
$$;

create trigger user_roles_exclusion_check
  before insert on user_roles
  for each row
  execute function enforce_student_teacher_exclusion();

create or replace function enforce_panelist_cap()
returns trigger
language plpgsql
as $$
declare
  panelist_count integer;
begin
  if new.role = 'Panelist' then
    select count(*) into panelist_count
    from user_roles
    where role = 'Panelist';

    if panelist_count >= 6 then
      raise exception 'Panelist cap reached. Maximum 6 Panelist accounts are allowed platform-wide.';
    end if;
  end if;

  return new;
end;
$$;

create trigger user_roles_panelist_cap
  before insert on user_roles
  for each row
  execute function enforce_panelist_cap();

-- Panelist requires Teacher. UI filters for Teacher accounts, but this
-- keeps the constraint true regardless of how the insert arrives.
create or replace function enforce_panelist_requires_teacher()
returns trigger
language plpgsql
as $$
begin
  if new.role = 'Panelist' and not exists (
    select 1 from user_roles
    where user_id = new.user_id and role = 'Teacher'
  ) then
    raise exception 'Cannot assign Panelist to an account that does not hold Teacher.';
  end if;

  return new;
end;
$$;

create trigger user_roles_panelist_requires_teacher
  before insert on user_roles
  for each row
  execute function enforce_panelist_requires_teacher();

alter table user_roles enable row level security;

create policy "user_roles_select_own"
  on user_roles
  for select
  to authenticated
  using (auth.uid()::text = user_id);

-- Fine-grained rules (e.g. Researcher cannot assign Developer) are in
-- the application layer. This policy gates the database action only.
create policy "user_roles_insert_admin"
  on user_roles
  for insert
  to authenticated
  with check (
    exists (
      select 1 from user_roles ur
      where ur.user_id = auth.uid()::text
        and ur.role in ('Developer', 'Researcher')
    )
  );

create policy "user_roles_delete_admin"
  on user_roles
  for delete
  to authenticated
  using (
    exists (
      select 1 from user_roles ur
      where ur.user_id = auth.uid()::text
        and ur.role in ('Developer', 'Researcher')
    )
  );