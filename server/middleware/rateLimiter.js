import { createRateLimiter } from '../utils/distributedRateLimit.js';

export const preAuthLimiter = createRateLimiter({
  name: 'pre-auth-ip',
  limit: 3000,
  windowMs: 5 * 60 * 1000,
  keyBy: 'ip',
  message: 'Too many requests from this network. Please wait before trying again.',
});

export const generalLimiter = createRateLimiter({
  name: 'general',
  limit: 200,
  windowMs: 5 * 60 * 1000,
  message: 'You are making requests too quickly. Please wait a moment and try again.',
});

export const authLimiter = createRateLimiter({
  name: 'authentication',
  limit: 30,
  windowMs: 15 * 60 * 1000,
  keyBy: 'ip',
  message: 'Too many authentication attempts. Please wait before trying again.',
});

export const mutationLimiter = createRateLimiter({
  name: 'mutations',
  limit: 60,
  windowMs: 60 * 1000,
  message: 'Too many changes in a short time. Please slow down and try again.',
});
