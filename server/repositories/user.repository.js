import supabase from '../config/supabase.js';

export async function findUserById(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, username, display_name, avatar_url, bio, created_at')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findUserByUsername(username) {
  const { data, error } = await supabase
    .from('users')
    .select('id, username')
    .eq('username', username)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function findUserByEmail(email) {
  const { data, error } = await supabase
    .from('users')
    .select('id, email')
    .eq('email', email)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data ?? null;
}

export async function createUser(user) {
  const { data, error } = await supabase
    .from('users')
    .insert(user)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateUser(userId, updates) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
export async function searchUsersByUsername(query, limit = 20) {
  const normalized = String(query ?? '').trim();
  if (!normalized) return [];
  const { data, error } = await supabase
    .from('users')
    .select('id, username, display_name, avatar_url')
    .ilike('username', `%${normalized}%`)
    .order('username', { ascending: true })
    .limit(Math.min(50, Math.max(1, limit)));
  if (error) throw error;
  return data ?? [];
}
