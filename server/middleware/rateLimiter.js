import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

export const generalLimiter = rateLimit({
  windowMs:         5 * 60 * 1000,
  limit:            200,
  standardHeaders:  true,
  legacyHeaders:    false,
  keyGenerator: (req) => {
    if (req.rateLimitUserId) {
      return `user:${req.rateLimitUserId}`;
    }

    return `ip:${ipKeyGenerator(req.ip)}`;
  },
  message:          { message: 'Too many requests. Please try again later.' },
});

export const authLimiter = rateLimit({
  windowMs:         15 * 60 * 1000,
  max:              20,
  standardHeaders:  true,
  legacyHeaders:    false,
  message:          { message: 'Too many login attempts. Please try again later.' },
});
