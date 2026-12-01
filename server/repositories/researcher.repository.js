import supabase from '../config/supabase.js';

const PROFILE_FIELDS = 'id, user_id, slug, role, summary, academic_strand, full_name, full_name_public, fields, contributions, biography, interests, expertise, methodology, projects, publications, education, affiliations, awards, links, custom_sections, featured, sort_order, published, created_at, updated_at';
const PUBLIC_FIELDS = PROFILE_FIELDS;

export async function listProfiles({ publishedOnly = false } = {}) {
  let query = supabase.from('researcher_profiles').select(`${PROFILE_FIELDS}, users!researcher_profiles_user_id_fkey!inner(id, username, display_name, avatar_url, profile_visibility)`);
  if (publishedOnly) query = query.eq('published', true);
  const { data, error } = await query.order('featured', { ascending: false }).order('sort_order').order('created_at');
  if (error) throw error;
  return data ?? [];
}
export async function findBySlug(slug) {
  const { data, error } = await supabase.from('researcher_profiles').select(`${PUBLIC_FIELDS}, users!researcher_profiles_user_id_fkey!inner(id, username, display_name, avatar_url, profile_visibility)`).eq('slug', slug).eq('published', true).maybeSingle();
  if (error) throw error;
  return data ?? null;
}
export async function findByUserId(userId) {
  const { data, error } = await supabase.from('researcher_profiles').select(`${PROFILE_FIELDS}, users!researcher_profiles_user_id_fkey!inner(id, username, display_name, avatar_url, profile_visibility)`).eq('user_id', userId).maybeSingle();
  if (error) throw error;
  return data ?? null;
}
export async function findById(id) {
  const { data, error } = await supabase.from('researcher_profiles').select(PROFILE_FIELDS).eq('id', id).maybeSingle();
  if (error) throw error;
  return data ?? null;
}
export async function createProfile(payload) {
  const { data, error } = await supabase.from('researcher_profiles').insert(payload).select(PROFILE_FIELDS).single();
  if (error) throw error;
  return data;
}
export async function updateProfile(id, payload) {
  const { data, error } = await supabase.from('researcher_profiles').update(payload).eq('id', id).select(PROFILE_FIELDS).single();
  if (error) throw error;
  return data;
}
export async function deleteProfile(id) {
  const { error } = await supabase.from('researcher_profiles').delete().eq('id', id);
  if (error) throw error;
}
export async function findAccount(userId) {
  const { data, error } = await supabase.from('users').select('id, username, display_name, avatar_url').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data ?? null;
}
