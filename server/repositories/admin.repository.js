import supabase from '../config/supabase.js';

export async function findSettingByKey(key) {
  const { data, error } = await supabase
    .from('admin_settings')
    .select('key, value, updated_by, updated_at')
    .eq('key', key)
    .single();

  if (error) throw error;
  return data;
}

export async function findAllSettings() {
  const { data, error } = await supabase
    .from('admin_settings')
    .select('key, value, updated_by, updated_at')
    .order('key', { ascending: true });

  if (error) throw error;
  return data;
}

export async function countActiveGameSessions() {
  const { count, error } = await supabase
    .from('game_sessions')
    .select('id', { count: 'exact', head: true })
    .in('status', ['waiting', 'in_progress']);

  if (error) throw error;
  return count ?? 0;
}

export async function updateRoomCaps(caps, updatedBy) {
  const { data, error } = await supabase.rpc('update_room_caps', {
    p_caps: caps,
    p_updated_by: updatedBy,
  });
  if (error) throw error;
  return data;
}

export async function updateSetting(key, value, updatedBy) {
  const { data, error } = await supabase
    .from('admin_settings')
    .update({ value, updated_by: updatedBy })
    .eq('key', key)
    .select()
    .single();

  if (error) throw error;
  return data;
}