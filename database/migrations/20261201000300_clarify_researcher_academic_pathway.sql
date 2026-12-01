-- Clarify that this optional field accepts a track, strand, pathway, or program label.
-- The existing academic_strand column is retained for backward compatibility.
comment on column public.researcher_profiles.academic_strand is
  'Optional track, strand, pathway, or program label using the terminology applicable to the learner''s curriculum (for example Academic - STEM, TVL - ICT, or TechPro - Automotive). Do not store section or student identifiers.';
