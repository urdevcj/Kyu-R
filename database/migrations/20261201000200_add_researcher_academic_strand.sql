-- Add a minimal, optional academic context field for student researcher profiles.
alter table public.researcher_profiles
  add column if not exists academic_strand varchar(80);

comment on column public.researcher_profiles.academic_strand is
  'Optional, general academic strand (for example STEM or HUMSS); do not store section or student identifiers.';
