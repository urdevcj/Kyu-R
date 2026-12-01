import supabase from '../config/supabase.js';

export async function findUserById(userId) {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, username, display_name, avatar_url, bio, profile_visibility, created_at')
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
  const safePattern = `%${normalized.replace(/[\\%_]/g, '')}%`;
  const [byUsername, byName] = await Promise.all([
    supabase.from('users').select('id, email, username, display_name, avatar_url').ilike('username', safePattern).eq('profile_visibility', 'public').not('email', 'ilike', '%@deleted.invalid').limit(limit),
    supabase.from('users').select('id, email, username, display_name, avatar_url').ilike('display_name', safePattern).eq('profile_visibility', 'public').not('email', 'ilike', '%@deleted.invalid').limit(limit),
  ]);
  if (byUsername.error) throw byUsername.error;
  if (byName.error) throw byName.error;
  const unique = new Map();
  for (const user of [...(byUsername.data ?? []), ...(byName.data ?? [])]) unique.set(user.id, user);
  return [...unique.values()].sort((a, b) => String(a.username ?? '').localeCompare(String(b.username ?? ''))).slice(0, Math.min(50, Math.max(1, limit)));
}

export async function findUsersByIds(userIds) {
  const ids = [...new Set((userIds ?? []).filter(Boolean).map(String))];
  if (!ids.length) return [];
  const { data, error } = await supabase
    .from('users')
    .select('id, email, username, display_name, avatar_url')
    .in('id', ids);
  if (error) throw error;
  return data ?? [];
}
