import { createHash } from 'node:crypto';
import { getAuth } from '../config/firebase.js';

const CACHE_TTL_MS = 15 * 60 * 1000;
const MAX_CACHE_ENTRIES = 2000;
const avatarCache = new Map();

function createGravatarUrl(email) {
  const normalized = String(email ?? '').trim().toLowerCase();
  if (!normalized || normalized.endsWith('@deleted.invalid')) return null;
  const hash = createHash('sha256').update(normalized).digest('hex');
  return `https://gravatar.com/avatar/${hash}?d=404`;
}

function readCached(uid) {
  const entry = avatarCache.get(uid);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    avatarCache.delete(uid);
    return null;
  }
  return entry;
}

function writeCached(uid, googlePhotoUrl) {
  if (avatarCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = avatarCache.keys().next().value;
    if (oldestKey) avatarCache.delete(oldestKey);
  }
  avatarCache.set(uid, {
    googlePhotoUrl: typeof googlePhotoUrl === 'string' && googlePhotoUrl.trim()
      ? googlePhotoUrl.trim()
      : null,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

/**
 * Derives Gravatar and linked-Google image URLs without persisting either
 * value or exposing account email addresses in API responses.
 */
export async function resolveAvatarFallbacks(users = []) {
  const profiles = [...new Map(
    users
      .filter((user) => user?.id && typeof user.email === 'string')
      .map((user) => [String(user.id), user])
  ).values()];
  if (!profiles.length) return new Map();

  const unresolvedIds = [];
  for (const profile of profiles) {
    if (!readCached(String(profile.id))) unresolvedIds.push(String(profile.id));
  }

  for (let offset = 0; offset < unresolvedIds.length; offset += 100) {
    const batch = unresolvedIds.slice(offset, offset + 100);
    try {
      const result = await getAuth().getUsers(batch.map((uid) => ({ uid })));
      const records = new Map((result.users ?? []).map((record) => [record.uid, record]));
      for (const uid of batch) {
        const googleProvider = records.get(uid)?.providerData?.find(
          (provider) => provider.providerId === 'google.com'
        );
        writeCached(uid, googleProvider?.photoURL ?? null);
      }
    } catch {
      // A Firebase lookup outage must not break profile or leaderboard APIs.
      // Leave these IDs uncached so a later request can retry the lookup.
    }
  }

  return new Map(profiles.map((profile) => {
    const cached = readCached(String(profile.id));
    return [String(profile.id), {
      gravatarUrl: createGravatarUrl(profile.email),
      googlePhotoUrl: cached?.googlePhotoUrl ?? null,
    }];
  }));
}

export function withAvatarFallbacks(user, fallbacks) {
  if (!user) return user;
  const fallback = fallbacks?.get(String(user.id));
  if (!fallback) return user;
  return { ...user, ...fallback };
}
