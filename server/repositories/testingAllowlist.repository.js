import supabase from '../config/supabase.js';

export async function findAllowlistEntries() {
  const { data, error } = await supabase
    .from('testing_allowlist')
    .select(`
      user_id,
      granted_at,
      granted_by,
      users!user_id ( id, email, username, display_name, avatar_url )
    `)
    .order('granted_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function isUserAllowlisted(userId) {
  const { count, error } = await supabase
    .from('testing_allowlist')
    .select('user_id', { count: 'exact', head: true })
    .eq('user_id', userId);

  if (error) throw error;
  return count > 0;
}

export async function addToAllowlist(userId, grantedBy) {
  const { error } = await supabase
    .from('testing_allowlist')
    .upsert(
      { user_id: userId, granted_by: grantedBy },
      { onConflict: 'user_id', ignoreDuplicates: true }
    );

  if (error) throw error;
  return { user_id: userId };
}

export async function removeFromAllowlist(userId) {
  const { error } = await supabase
    .from('testing_allowlist')
    .delete()
    .eq('user_id', userId);

  if (error) throw error;
}