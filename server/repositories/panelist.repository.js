import supabase from '../config/supabase.js';
import { MAX_PANELISTS } from '../utils/constants.js';

export async function findAllPanelists() {
  const { data, error } = await supabase
    .from('user_roles')
    .select(`
      user_id,
      role,
      granted_at,
      granted_by,
      users!user_id ( id, email, username, display_name, avatar_url )
    `)
    .contains('role', ['Panelist'])
    .order('granted_at', { ascending: true });

  if (error) throw error;
  return data;
}

export async function countPanelists() {
  const { count, error } = await supabase
    .from('user_roles')
    .select('user_id', { count: 'exact', head: true })
    .contains('role', ['Panelist']);

  if (error) throw error;
  return count;
}

export async function isPanelistCapReached() {
  const count = await countPanelists();
  return count >= MAX_PANELISTS;
}

export async function assignPanelist(userId, grantedBy) {
  const { error } = await supabase.rpc('admin_change_user_role', {
    p_user_id: userId,
    p_role: 'Panelist',
    p_action: 'grant',
    p_granted_by: grantedBy,
  });
  if (error) throw error;
}

export async function revokePanelist(userId, grantedBy) {
  const { error } = await supabase.rpc('admin_change_user_role', {
    p_user_id: userId,
    p_role: 'Panelist',
    p_action: 'revoke',
    p_granted_by: grantedBy,
  });
  if (error) throw error;
}