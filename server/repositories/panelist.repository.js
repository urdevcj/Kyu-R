import supabase from '../config/supabase.js';
import { MAX_PANELISTS } from '../utils/constants.js';

export async function findAllPanelists() {
  const { data, error } = await supabase
    .from('user_roles')
    .select(`
      user_id,
      granted_at,
      granted_by,
      users!user_id ( username, display_name, avatar_url )
    `)
    .eq('role', 'Panelist')
    .order('granted_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function countPanelists() {
  const { count, error } = await supabase
    .from('user_roles')
    .select('user_id', { count: 'exact', head: true })
    .eq('role', 'Panelist');

  if (error) throw error;
  return count;
}

export async function isPanelistCapReached() {
  const count = await countPanelists();
  return count >= MAX_PANELISTS;
}

export async function assignPanelist(userId, grantedBy) {
  const { data, error } = await supabase
    .from('user_roles')
    .insert({ user_id: userId, role: 'Panelist', granted_by: grantedBy })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function revokePanelist(userId) {
  const { error } = await supabase
    .from('user_roles')
    .delete()
    .eq('user_id', userId)
    .eq('role', 'Panelist');

  if (error) throw error;
}