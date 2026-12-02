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
local added = redis.call('SADD', KEYS[1], ARGV[1])
local count = redis.call('SCARD', KEYS[1])
if count > tonumber(ARGV[2]) then
  if added == 1 then redis.call('SREM', KEYS[1], ARGV[1]) end
  return -1
end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[3]))
return count
`;

const RELEASE_SOCKET_SLOT_SCRIPT = `
redis.call('SREM', KEYS[1], ARGV[1])
local count = redis.call('SCARD', KEYS[1])
if count == 0 then
  return redis.call('DEL', KEYS[1])
end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]))
return count
`;

export async function claimSocketSlot(userId, socketId, maxConnections = 5) {
  const key = `security:socket-slots:${hashKey(userId)}`;
  const result = await redis.eval(CLAIM_SOCKET_SLOT_SCRIPT, [key], [
    socketId,
    String(maxConnections),
    '90',
  ]);
  return Number(result) >= 0;
}

export async function releaseSocketSlot(userId, socketId) {
  const key = `security:socket-slots:${hashKey(userId)}`;
  return redis.eval(RELEASE_SOCKET_SLOT_SCRIPT, [key], [socketId, '90']);
}

export async function renewSocketSlot(userId, socketId) {
  const key = `security:socket-slots:${hashKey(userId)}`;
  return redis.eval(
    `if redis.call('SISMEMBER', KEYS[1], ARGV[1]) == 1 then redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2])); return 1 end; return 0`,
    [key],
    [socketId, '90']
  );
}
