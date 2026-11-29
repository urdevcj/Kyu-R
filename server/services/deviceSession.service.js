import { randomUUID } from 'node:crypto';
import supabase from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';
import { isDeviceConnected, requestDeviceTakeover } from '../socket/index.js';
import { isDeviceSessionActive } from '../repositories/deviceSession.repository.js';

const REQUEST_TTL_MS = 60_000;
const PRESENCE_WAIT_MS = 1_500;

async function waitForDeviceConnection(userId, deviceId) {
  const deadline = Date.now() + PRESENCE_WAIT_MS;
  while (Date.now() < deadline) {
    if (await isDeviceConnected(userId, deviceId)) return true;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return isDeviceConnected(userId, deviceId);
}

export async function claimDeviceSession(userId, deviceId) {
  const { data, error } = await supabase.rpc('claim_device_session', {
    p_user_id: userId,
    p_device_id: deviceId,
  });
  if (error) throw error;
  return data;
}

export async function requestDeviceSession(userId, deviceId) {
  const claim = await claimDeviceSession(userId, deviceId);
  if (claim?.status === 'granted') return { status: 'granted' };

  const activeDeviceId = claim?.active_device_id;
  if (!activeDeviceId || !(await waitForDeviceConnection(userId, activeDeviceId))) {
    throw new AppError(
      'This account is still active on another device, but that device is offline. Sign out from the active device before signing in here.',
      409,
      'SESSION_ACTIVE_OFFLINE'
    );
  }

  const { error: expiryError } = await supabase
    .from('device_session_login_requests')
    .update({ status: 'expired' })
    .eq('user_id', userId)
    .eq('status', 'pending')
    .lte('expires_at', new Date().toISOString());
  if (expiryError) throw expiryError;

  const requestId = randomUUID();
  const expiresAt = new Date(Date.now() + REQUEST_TTL_MS).toISOString();
  const { error } = await supabase
    .from('device_session_login_requests')
    .insert({
      id: requestId,
      user_id: userId,
      requesting_device_id: deviceId,
      active_device_id: activeDeviceId,
      status: 'pending',
      expires_at: expiresAt,
    });

  if (error) {
    if (error.code === '23505') {
      throw new AppError('Another sign-in request is already waiting for this account.', 409, 'SESSION_REQUEST_PENDING');
    }
    throw error;
  }

  const delivered = await requestDeviceTakeover(userId, activeDeviceId, {
    type: 'session:takeover-request',
    requestId,
    expiresAt,
  });

  if (!delivered) {
    await supabase
      .from('device_session_login_requests')
      .update({ status: 'expired' })
      .eq('id', requestId)
      .eq('status', 'pending');
    throw new AppError(
      'This account is still active on another device, but that device went offline. Sign out from the active device before signing in here.',
      409,
      'SESSION_ACTIVE_OFFLINE'
    );
  }

  return { status: 'pending', requestId, expiresInMs: REQUEST_TTL_MS };
}

export async function respondToDeviceSessionRequest(userId, activeDeviceId, requestId, approve) {
  const { data, error } = await supabase.rpc('respond_device_session_request', {
    p_user_id: userId,
    p_active_device_id: activeDeviceId,
    p_request_id: requestId,
    p_approve: approve,
  });
  if (error) throw error;

  if (data?.status === 'approved') {
    await requestDeviceTakeover(userId, activeDeviceId, {
      type: 'session:revoked',
      requestId,
      reason: 'SESSION_REPLACED',
    });
  }

  return data;
}

export async function getDeviceSessionRequest(userId, requestId) {
  const { data, error } = await supabase
    .from('device_session_login_requests')
    .select('status, expires_at')
    .eq('id', requestId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new AppError('Sign-in request was not found.', 404, 'SESSION_REQUEST_NOT_FOUND');

  if (data.status === 'pending' && new Date(data.expires_at).getTime() <= Date.now()) {
    await supabase
      .from('device_session_login_requests')
      .update({ status: 'expired' })
      .eq('id', requestId)
      .eq('status', 'pending');
    return { status: 'expired' };
  }

  return { status: data.status };
}

export async function releaseDeviceSession(userId, deviceId) {
  const { data, error } = await supabase.rpc('release_device_session', {
    p_user_id: userId,
    p_device_id: deviceId,
  });
  if (error) throw error;

  if (data?.status === 'released') {
    await requestDeviceTakeover(userId, deviceId, {
      type: 'session:revoked',
      reason: 'SESSION_RELEASED',
    });
  }

  return data;
}

export { isDeviceSessionActive };

export async function clearDeviceSessions(userId) {
  const [sessionResult, requestResult] = await Promise.all([
    supabase.from('active_device_sessions').delete().eq('user_id', userId),
    supabase.from('device_session_login_requests').delete().eq('user_id', userId),
  ]);
  if (sessionResult.error) throw sessionResult.error;
  if (requestResult.error) throw requestResult.error;
}
