import supabase from '../config/supabase.js';

export async function findRolesByUserId(userId) {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role, granted_at, granted_by')
    .eq('user_id', userId);

  if (error) throw error;
  return data;
}

export async function findRoleNamesByUserId(userId) {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId);

  if (error) throw error;
  return data.map(row => row.role);
}

export async function changeRole(userId, role, action, grantedBy = null) {
  const { error } = await supabase.rpc('admin_change_user_role', {
    p_user_id: userId,
    p_role: role,
    p_action: action,
    p_granted_by: grantedBy,
  });
  if (error) throw error;
}

export async function replaceRole(userId, fromRole, toRole, replacedBy) {
  const { error } = await supabase.rpc('admin_replace_user_role', {
    p_user_id: userId,
    p_from_role: fromRole,
    p_to_role: toRole,
    p_replaced_by: replacedBy,
  });
  if (error) throw error;
}

export async function assignRole(userId, role, grantedBy = null) {
  return changeRole(userId, role, 'grant', grantedBy);
}

export async function hasRole(userId, role) {
  const { count, error } = await supabase
    .from('user_roles')
    .select('role', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('role', role);

  if (error) throw error;
  return count > 0;
}