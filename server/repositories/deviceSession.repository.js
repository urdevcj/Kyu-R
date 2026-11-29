import supabase from '../config/supabase.js';

export async function isDeviceSessionActive(userId, deviceId) {
  const { data, error } = await supabase.rpc('is_device_session_active', {
    p_user_id: userId,
    p_device_id: deviceId,
  });
  if (error) throw error;
  return data === true;
}
