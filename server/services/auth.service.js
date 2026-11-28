import admin from '../config/firebase.js';
import * as userRepository from '../repositories/user.repository.js';
import * as roleRepository from '../repositories/role.repository.js';
import { Roles } from '../utils/roles.js';
import { AppError } from '../middleware/errorHandler.js';

export async function registerUser({ uid, email, username, displayName }) {
  const existingUsername = await userRepository.findUserByUsername(username);
  if (existingUsername) {
    throw new AppError('Username is already taken.', 409);
  }

  const existingEmail = await userRepository.findUserByEmail(email);
  if (existingEmail) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await userRepository.createUser({
    id:           uid,
    email,
    username,
    display_name: displayName,
  });

  await roleRepository.assignRole(uid, Roles.STUDENT, null);

  return user;
}

export async function getUserWithRoles(uid) {
  const user = await userRepository.findUserById(uid);

  if (!user) {
    throw new AppError('User profile not found. Complete registration first.', 404);
  }

  const roles = await roleRepository.findRoleNamesByUserId(uid);

  // Repair missing Student role — can happen if a previous registration
  // partially failed before the role assignment completed.
  if (roles.length === 0) {
    await roleRepository.assignRole(uid, Roles.STUDENT, null);
    roles.push(Roles.STUDENT);
  }

  return { ...user, roles };
}

export async function deleteAccount(uid) {
  await admin.auth().deleteUser(uid);
  await userRepository.updateUser(uid, { email: `deleted_${uid}@deleted.com` });
  await roleRepository.revokeAllRoles(uid);
}