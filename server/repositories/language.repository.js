import supabase from '../config/supabase.js';

export async function findAllLanguages() {
  const { data, error } = await supabase
    .from('languages')
    .select('id, name, is_active')
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function findActiveLanguages() {
  const { data, error } = await supabase
    .from('languages')
    .select('id, name')
    .eq('is_active', true)
    .order('name', { ascending: true });

  if (error) throw error;
  return data;
}

export async function findLanguageById(languageId) {
  const { data, error } = await supabase
    .from('languages')
    .select('id, name, is_active')
    .eq('id', languageId)
    .single();

  if (error) throw error;
  return data;
}

export async function createLanguage(name, createdBy) {
  const { data, error } = await supabase
    .from('languages')
    .insert({ name, created_by: createdBy })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateLanguage(languageId, updates) {
  const { data, error } = await supabase
    .from('languages')
    .update(updates)
    .eq('id', languageId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteLanguage(languageId) {
  const { error } = await supabase
    .from('languages')
    .delete()
    .eq('id', languageId);

  if (error) throw error;
}