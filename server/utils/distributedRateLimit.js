import { createHash } from 'node:crypto';
import redis from '../config/redis.js';

const RATE_LIMIT_SCRIPT = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
end
local ttl = redis.call('TTL', KEYS[1])
return { count, ttl }
`;

function hashKey(value) {
  return createHash('sha256').update(String(value)).digest('hex');
}

export function getRequestIp(req) {
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export async function consumeRateLimit(key, limit, windowSeconds) {
  const redisKey = `security:rate:${hashKey(key)}`;
  const result = await redis.eval(RATE_LIMIT_SCRIPT, [redisKey], [String(windowSeconds)]);
  const count = Number(result?.[0] ?? 0);
  const ttl = Math.max(1, Number(result?.[1] ?? windowSeconds));

  return {
    allowed: count <= limit,
    count,
    retryAfter: ttl,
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
    if (req.path === '/health' || req.path === '/ready') return next();

    const identity = keyBy === 'ip'
      ? `ip:${getRequestIp(req)}`
      : req.rateLimitUserId
        ? `user:${req.rateLimitUserId}`
        : `ip:${getRequestIp(req)}`;

    try {
      const result = await consumeRateLimit(`http:${name}:${identity}`, limit, windowSeconds);
      res.setHeader('RateLimit-Limit', String(limit));
      res.setHeader('RateLimit-Remaining', String(Math.max(0, limit - result.count)));
      res.setHeader('RateLimit-Reset', String(result.retryAfter));

      if (!result.allowed) {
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
