import * as userRepository from '../repositories/user.repository.js';
import * as roleRepository from '../repositories/role.repository.js';
import { AppError }        from '../middleware/errorHandler.js';
import { resolveAvatarFallbacks } from './avatarFallback.service.js';
import * as performanceRepository from '../repositories/performance.repository.js';

export async function getProfile(userId) {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const fallbacks = await resolveAvatarFallbacks([user]);
  return normalizeUser(user, fallbacks.get(String(user.id)));
}

function normalizeUser(user, fallbacks = {}) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.display_name,
    avatarUrl: user.avatar_url,
    googlePhotoUrl: fallbacks.googlePhotoUrl ?? null,
    bio: user.bio,
    profileVisibility: user.profile_visibility ?? 'public',
    createdAt: user.created_at,
  };
}

export async function updateProfile(userId, updates) {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const dbUpdates = {};

  if (updates.displayName !== undefined) dbUpdates.display_name = updates.displayName;
  if (updates.bio         !== undefined) dbUpdates.bio          = updates.bio;
  if (updates.avatarUrl   !== undefined) dbUpdates.avatar_url   = updates.avatarUrl;
  if (updates.profileVisibility !== undefined) dbUpdates.profile_visibility = updates.profileVisibility;

  const updated = await userRepository.updateUser(userId, dbUpdates);
  const fallbacks = await resolveAvatarFallbacks([updated]);
  return normalizeUser(updated, fallbacks.get(String(updated.id)));
}

export async function changeUsername(userId, newUsername) {
  const existing = await userRepository.findUserByUsername(newUsername);

  if (existing && existing.id !== userId) {
    throw new AppError('Username is already taken.', 409);
  }

  try {
    const updated = await userRepository.updateUser(userId, { username: newUsername });
    const fallbacks = await resolveAvatarFallbacks([updated]);
    return normalizeUser(updated, fallbacks.get(String(updated.id)));
  } catch (error) {
    if (error?.code === '23505') {
      throw new AppError('Username is already taken.', 409);
    }
    throw error;
  }
}

export async function getUserPublicProfile(userId) {
  const user = await userRepository.findUserById(userId);

  if (!user || String(user.email ?? '').toLowerCase().endsWith('@deleted.invalid')) {
    throw new AppError('User not found.', 404);
  }

  if ((user.profile_visibility ?? 'public') === 'private') {
    throw new AppError('This profile is private.', 404);
  }

  const fallbacks = await resolveAvatarFallbacks([user]);
  const fallback = fallbacks.get(String(user.id));
  const records = await performanceRepository.findPerformanceByUserId(user.id);
  const totalAnswered = (records ?? []).reduce((sum, record) => sum + (Number(record.total_answered) || 0), 0);
  const totalCorrect = (records ?? []).reduce((sum, record) => sum + (Number(record.total_correct) || 0), 0);
  return {
    id:          user.id,
    username:    user.username,
    displayName: user.display_name,
    avatarUrl:   user.avatar_url,
    googlePhotoUrl: fallback?.googlePhotoUrl ?? null,
    bio:         user.bio,
    createdAt:   user.created_at,
    stats: {
      totalAnswered,
      totalCorrect,
      accuracy: totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0,
      subjectsPracticed: (records ?? []).filter((record) => Number(record.total_answered) > 0).length,
    },
  };
}

export async function searchUsers(query, { includeRoles = false } = {}) {
  const normalized = String(query ?? '').trim();
  if (!normalized) return [];
  if (normalized.length > 100) {
    throw new AppError('Search query cannot exceed 100 characters.', 422);
  }

  const users = await userRepository.searchUsersByUsername(normalized);
  const fallbacks = await resolveAvatarFallbacks(users);
  return Promise.all(users.map(async (user) => {
    const result = {
      id: user.id,
      username: user.username,
      displayName: user.display_name,
      avatarUrl: user.avatar_url,
      googlePhotoUrl: fallbacks.get(String(user.id))?.googlePhotoUrl ?? null,
    };
    if (includeRoles) result.roles = await roleRepository.findRoleNamesByUserId(user.id);
    return result;
  }));
}