import supabase from '../config/supabase.js';

export async function findAllSubjects() {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, name, is_active')
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function findActiveSubjects() {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, name')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function findSubjectById(subjectId) {
  const { data, error } = await supabase
    .from('subjects')
    .select('id, name, is_active')
    .eq('id', subjectId)
    .maybeSingle();

  if (error) throw error;
  return data ?? null;
}

export async function createSubject(name, createdBy) {
  const { data, error } = await supabase
    .from('subjects')
    .insert({ name, created_by: createdBy })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateSubject(subjectId, updates) {
  const { data, error } = await supabase
    .from('subjects')
    .update(updates)
    .eq('id', subjectId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteSubject(subjectId) {
  const { error } = await supabase
    .from('subjects')
    .delete()
    .eq('id', subjectId);

  if (error) throw error;
}
