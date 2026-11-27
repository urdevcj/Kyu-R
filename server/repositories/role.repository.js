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

export async function assignRole(userId, role, grantedBy) {
  const { data, error } = await supabase
    .from('user_roles')
    .insert({ user_id: userId, role, granted_by: grantedBy })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function revokeRole(userId, role) {
  const { error } = await supabase
    .from('user_roles')
    .delete()
    .eq('user_id', userId)
    .eq('role', role);

  if (error) throw error;
}

export async function revokeAllRoles(userId) {
  const { error } = await supabase
    .from('user_roles')
    .delete()
    .eq('user_id', userId);

  if (error) throw error;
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