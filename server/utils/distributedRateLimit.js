import { createHash } from 'node:crypto';
import redis from '../config/redis.js';

const RATE_LIMIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
end
if count > tonumber(ARGV[2]) then
  return { count, redis.call('TTL', KEYS[1]) }
end
return { count, 0 }
`;

const COMBINED_RATE_LIMIT_SCRIPT = `
local results = {}
for index, key in ipairs(KEYS) do
  local argIndex = (index - 1) * 2
  local count = redis.call('INCR', key)
  if count == 1 then
    redis.call('EXPIRE', key, tonumber(ARGV[argIndex + 1]))
  end
  local ttl = 0
  if count > tonumber(ARGV[argIndex + 2]) then
    ttl = redis.call('TTL', key)
    results[index] = { count, ttl }
    return results
  end
  results[index] = { count, ttl }
end
return results
`;

function hashKey(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

export function getRequestIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export async function consumeRateLimit(key, limit, windowSeconds) {
  const redisKey = `security:rate:${hashKey(key)}`;
  const result = await redis.eval(RATE_LIMIT_SCRIPT, [redisKey], [String(windowSeconds), String(limit)]);
  const count = Number(result?.[0] ?? 0);
  const allowed = count <= limit;
  const ttl = Number(result?.[1] ?? 0);

  return {
    allowed,
    count,
    retryAfter: allowed ? windowSeconds : Math.max(1, ttl || windowSeconds),
  };
}

export async function consumeRateLimits(policies) {
  if (!Array.isArray(policies) || policies.length === 0) return [];
  const keys = policies.map(policy => `security:rate:${hashKey(policy.key)}`);
  const args = policies.flatMap(policy => [String(policy.windowSeconds), String(policy.limit)]);
  const results = await redis.eval(COMBINED_RATE_LIMIT_SCRIPT, keys, args);
  return policies.map((policy, index) => {
    const count = Number(results?.[index]?.[0] ?? 0);
    const ttl = Number(results?.[index]?.[1] ?? 0);
    return {
      name: policy.name,
      limit: policy.limit,
      allowed: count <= policy.limit,
      count,
      retryAfter: count <= policy.limit
        ? policy.windowSeconds
        : Math.max(1, ttl || policy.windowSeconds),
    };
  });
}

export function createRateLimiter({
  name,
  limit,
  windowMs,
  keyBy = 'identity',
  message = 'Too many requests. Please try again later.',
}) {
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));

  return async function distributedRateLimiter(req, res, next) {
    if (req.method === 'OPTIONS' || req.path === '/health' || req.path === '/ready') return next();

    const identity = keyBy === 'ip'
      ? `ip:${getRequestIp(req)}`
      : req.rateLimitUserId
        ? `user:${req.rateLimitUserId}`
        : `ip:${getRequestIp(req)}`;

    try {
      const result = await consumeRateLimit(`http:${name}:${identity}`, limit, windowSeconds);
      res.setHeader('RateLimit-Limit', String(limit));
      res.setHeader('RateLimit-Remaining', String(Math.max(0, limit - result.count)));
      if (!result.allowed) {
        res.setHeader('RateLimit-Reset', String(result.retryAfter));
        res.setHeader('Retry-After', String(result.retryAfter));
        return res.status(429).json({
          code: 'RATE_LIMITED',
          message,
          retryAfter: result.retryAfter,
        });
      }

      return next();
    } catch (error) {
      console.error(`[security] Rate limiter unavailable (${name}):`, error?.message ?? error);
      res.setHeader('Retry-After', '10');
      return res.status(503).json({
        code: 'RATE_LIMIT_UNAVAILABLE',
        message: 'This service is temporarily protecting itself. Please try again shortly.',
      });
    }
  };
}

const CLAIM_SOCKET_SLOT_SCRIPT = `
local now = tonumber(ARGV[4])
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now)
local addedSocket = redis.call('SADD', KEYS[2], ARGV[2])
redis.call('ZADD', KEYS[1], now + tonumber(ARGV[5]), ARGV[1])
local deviceCount = redis.call('ZCARD', KEYS[1])
if deviceCount > tonumber(ARGV[3]) then
  if addedSocket == 1 then redis.call('SREM', KEYS[2], ARGV[2]) end
  if redis.call('SCARD', KEYS[2]) == 0 then
    redis.call('ZREM', KEYS[1], ARGV[1])
    redis.call('DEL', KEYS[2])
  end
  return -1
end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[5]))
redis.call('EXPIRE', KEYS[2], tonumber(ARGV[5]))
return deviceCount
`;

const RELEASE_SOCKET_SLOT_SCRIPT = `
redis.call('SREM', KEYS[2], ARGV[2])
local remainingSockets = redis.call('SCARD', KEYS[2])
if remainingSockets == 0 then
  redis.call('DEL', KEYS[2])
  redis.call('ZREM', KEYS[1], ARGV[1])
end
local remainingDevices = redis.call('ZCARD', KEYS[1])
if remainingDevices == 0 then return redis.call('DEL', KEYS[1]) end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
return remainingDevices
`;

export async function claimSocketSlot(userId, deviceId, socketId, maxDevices = 2) {
  const userKey = 'security:device-slots:v2:' + hashKey(userId);
  const deviceKey = userKey + ':device:' + hashKey(deviceId);
  const result = await redis.eval(CLAIM_SOCKET_SLOT_SCRIPT, [userKey, deviceKey], [
    deviceId, socketId, String(maxDevices), String(Math.floor(Date.now() / 1000)), '180',
  ]);
  return Number(result) >= 0;
}

export async function releaseSocketSlot(userId, deviceId, socketId) {
  const userKey = 'security:device-slots:v2:' + hashKey(userId);
  const deviceKey = userKey + ':device:' + hashKey(deviceId);
  return redis.eval(RELEASE_SOCKET_SLOT_SCRIPT, [userKey, deviceKey], [deviceId, socketId, '180']);
}

export async function renewSocketSlot(userId, deviceId, socketId) {
  const userKey = 'security:device-slots:v2:' + hashKey(userId);
  const deviceKey = userKey + ':device:' + hashKey(deviceId);
  return redis.eval(
    "if redis.call('SISMEMBER', KEYS[2], ARGV[1]) == 1 then redis.call('ZADD', KEYS[1], tonumber(ARGV[2]) + tonumber(ARGV[3]), ARGV[4]); redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3])); redis.call('EXPIRE', KEYS[2], tonumber(ARGV[3])); return 1 end; return 0",
    [userKey, deviceKey],
    [socketId, String(Math.floor(Date.now() / 1000)), '180', deviceId]
  );
}

const RENEW_CONNECTION_LEASES_SCRIPT = `
local socketActive = redis.call('SISMEMBER', KEYS[2], ARGV[1])
if socketActive ~= 1 then return { 0, 0, 0 } end

redis.call('ZADD', KEYS[1], tonumber(ARGV[2]) + tonumber(ARGV[3]), ARGV[4])
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
redis.call('EXPIRE', KEYS[2], tonumber(ARGV[3]))

local gameplayRenewed = 1
if ARGV[5] == '1' then
  if redis.call('GET', KEYS[3]) ~= ARGV[6] then
    gameplayRenewed = 0
  else
    gameplayRenewed = redis.call('EXPIRE', KEYS[3], tonumber(ARGV[7]))
  end
end

local membershipRenewed = 1
if ARGV[8] == '1' then
  if redis.call('GET', KEYS[4]) ~= ARGV[9] then
    membershipRenewed = 0
  else
    membershipRenewed = redis.call('EXPIRE', KEYS[4], tonumber(ARGV[10]))
  end
end

return { 1, gameplayRenewed, membershipRenewed }
`;

export async function renewConnectionLeases(userId, deviceId, socketId, gameplayRoomCode = '', roomCode = '') {
  const userKey = 'security:device-slots:v2:' + hashKey(userId);
  const deviceKey = userKey + ':device:' + hashKey(deviceId);
  const gameplayKey = 'security:gameplay-lock:v1:' + hashKey(userId);
  const membershipKey = 'security:room-membership:v1:' + hashKey(userId);
  const gameplayOwner = gameplayRoomCode
    ? hashKey(deviceId) + ':' + gameplayRoomCode
    : '';

  const result = await redis.eval(
    RENEW_CONNECTION_LEASES_SCRIPT,
    [userKey, deviceKey, gameplayKey, membershipKey],
    [
      socketId,
      String(Math.floor(Date.now() / 1000)),
      '180',
      deviceId,
      gameplayRoomCode ? '1' : '0',
      gameplayOwner,
      '600',
      roomCode ? '1' : '0',
      roomCode,
      '600',
    ]
  );

  return {
    socketRenewed: Number(result?.[0]) === 1,
    gameplayRenewed: Number(result?.[1]) === 1,
    roomMembershipRenewed: Number(result?.[2]) === 1,
  };
}

const CLAIM_GAMEPLAY_LOCK_SCRIPT = `
local current = redis.call('GET', KEYS[1])
if current and current ~= ARGV[1] then return 0 end
redis.call('SET', KEYS[1], ARGV[1], 'EX', tonumber(ARGV[2]))
return 1
`;

const RENEW_GAMEPLAY_LOCK_SCRIPT = `
if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
return redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
`;

const RELEASE_GAMEPLAY_LOCK_SCRIPT = `
local current = redis.call('GET', KEYS[1])
local suffix = ':' .. ARGV[1]
if current and string.sub(current, -string.len(suffix)) == suffix then return redis.call('DEL', KEYS[1]) end
return 0
`;

const GAMEPLAY_LOCK_TTL_SECONDS = 600;
function gameplayLockKey(userId) {
  return 'security:gameplay-lock:v1:' + hashKey(userId);
}
function gameplayLockOwner(deviceId, roomCode) {
  return hashKey(deviceId) + ':' + roomCode;
}
export async function claimGameplayLock(userId, deviceId, roomCode) {
  const result = await redis.eval(CLAIM_GAMEPLAY_LOCK_SCRIPT, [gameplayLockKey(userId)], [
    gameplayLockOwner(deviceId, roomCode), String(GAMEPLAY_LOCK_TTL_SECONDS),
  ]);
  return Number(result) === 1;
}
export async function renewGameplayLock(userId, deviceId, roomCode) {
  const result = await redis.eval(RENEW_GAMEPLAY_LOCK_SCRIPT, [gameplayLockKey(userId)], [
    gameplayLockOwner(deviceId, roomCode), String(GAMEPLAY_LOCK_TTL_SECONDS),
  ]);
  return Number(result) === 1;
}
export async function releaseGameplayLock(userId, roomCode) {
  return redis.eval(RELEASE_GAMEPLAY_LOCK_SCRIPT, [gameplayLockKey(userId)], [roomCode]);
}