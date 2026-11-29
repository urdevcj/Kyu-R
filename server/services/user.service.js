import * as userRepository from '../repositories/user.repository.js';
import * as roleRepository from '../repositories/role.repository.js';
import { AppError }        from '../middleware/errorHandler.js';

export async function getProfile(userId) {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return normalizeUser(user);
}

function normalizeUser(user) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    displayName: user.display_name,
    avatarUrl: user.avatar_url,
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

  return normalizeUser(await userRepository.updateUser(userId, dbUpdates));
}

export async function changeUsername(userId, newUsername) {
  const existing = await userRepository.findUserByUsername(newUsername);

  if (existing && existing.id !== userId) {
    throw new AppError('Username is already taken.', 409);
  }

  try {
    return normalizeUser(await userRepository.updateUser(userId, { username: newUsername }));
  } catch (error) {
    if (error?.code === '23505') {
      throw new AppError('Username is already taken.', 409);
    }
    throw error;
  }
}

export async function getUserPublicProfile(userId) {
  const user = await userRepository.findUserById(userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if ((user.profile_visibility ?? 'public') === 'private') {
    throw new AppError('This profile is private.', 404);
  }

  return {
    id:          user.id,
    username:    user.username,
    displayName: user.display_name,
    avatarUrl:   user.avatar_url,
    bio:         user.bio,
    createdAt:   user.created_at,
  };
}

export async function searchUsers(query) {
  const users = await userRepository.searchUsersByUsername(query);
  return Promise.all(users.map(async (user) => ({
    id: user.id,
    username: user.username,
    displayName: user.display_name,
    avatarUrl: user.avatar_url,
    roles: await roleRepository.findRoleNamesByUserId(user.id),
  })));
}