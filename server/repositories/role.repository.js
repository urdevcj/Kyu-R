import supabase from '../config/supabase.js';

export async function findRolesByUserId(userId) {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role, granted_at, granted_by')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return [];
  return (data.role ?? []).map((role) => ({
    role,
    granted_at: data.granted_at,
    granted_by: data.granted_by,
  }));
}

export async function findRoleNamesByUserId(userId) {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data?.role ?? [];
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
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data?.role?.includes(role) ?? false;
}