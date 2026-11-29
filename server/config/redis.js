import { Redis } from '@upstash/redis';

const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

if (!redisUrl || !redisToken) {
  throw new Error('Missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN environment variable.');
}

try {
  if (new URL(redisUrl).protocol !== 'https:') {
    throw new Error('Upstash Redis REST URL must use HTTPS.');
  }
} catch (error) {
  if (error.message.includes('must use HTTPS')) throw error;
  throw new Error('Invalid UPSTASH_REDIS_REST_URL environment variable.');
}

const redis = new Redis({
  url: redisUrl,
  token: redisToken,
});

export default redis;
