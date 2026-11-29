import admin from '../config/firebase.js';
import supabase from '../config/supabase.js';
import * as userRepository from '../repositories/user.repository.js';
import * as roleRepository from '../repositories/role.repository.js';
import * as quizRepository from '../repositories/quiz.repository.js';
import { Roles } from '../utils/roles.js';
import { AppError } from '../middleware/errorHandler.js';
import { retryWrite } from '../utils/retryWrite.js';
import { disconnectUserSockets } from '../socket/index.js';
import { clearDeviceSessions } from './deviceSession.service.js';


function makeUsernameBase(firebaseUser) {
  const emailName = String(firebaseUser.email ?? '').split('@')[0];
  const displayName = String(firebaseUser.name ?? '');
  const raw = emailName || displayName || 'user';
  const cleaned = raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .toLowerCase();

  return cleaned.length >= 3 ? cleaned : 'user';
}

async function generateAvailableUsername(firebaseUser) {
  const uidPart = String(firebaseUser.uid)
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(-8)
    .toLowerCase() || 'account';

  const base = makeUsernameBase(firebaseUser).slice(0, 21);
  const root = `${base}_${uidPart}`.slice(0, 30);

  for (let attempt = 0; attempt < 100; attempt += 1) {
    const suffix = attempt === 0 ? '' : `_${attempt}`;
    const candidate = `${root.slice(0, 30 - suffix.length)}${suffix}`;
    const existing = await userRepository.findUserByUsername(candidate);

    if (!existing || existing.id === firebaseUser.uid) return candidate;
  }

  throw new AppError('Could not generate an available username. Please contact support.', 409);
}

/**
 * Ensures every authenticated Firebase account has a matching Kyu-R profile.
 * This covers Google sign-in and older Firebase accounts without a DB profile.
 */
export async function ensureUserProfile(firebaseUser) {
  const uid = firebaseUser?.uid;
  if (!uid) throw new AppError('Authenticated user ID is missing.', 401);

  let user = await userRepository.findUserById(uid);
  if (user) {
    const existingRoles = await roleRepository.findRoleNamesByUserId(uid);
    if (existingRoles.length === 0) {
      await roleRepository.assignRole(uid, Roles.STUDENT, null);
    }
    return user;
  }

  const email = String(firebaseUser.email ?? '').trim().toLowerCase();
  if (!email) {
    throw new AppError('A verified email address is required to create your Kyu-R profile.', 422);
  }

  const existingEmail = await userRepository.findUserByEmail(email);
  if (existingEmail && existingEmail.id !== uid) {
    throw new AppError('This email is already linked to another Kyu-R account. Contact support to resolve the account link.', 409);
  }

  const displayName = String(firebaseUser.name ?? firebaseUser.displayName ?? email.split('@')[0])
    .trim()
    .slice(0, 50) || 'Kyu-R User';
  const username = await generateAvailableUsername({ ...firebaseUser, uid, email });

  try {
    user = await userRepository.createUser({
      id: uid,
      email,
      username,
      display_name: displayName,
      avatar_url: firebaseUser.picture ?? null,
    });
  } catch (error) {
    // A concurrent request may have created the same profile first.
    if (error?.code !== '23505') throw error;
    user = await userRepository.findUserById(uid);
    if (!user) {
      const conflictingEmail = await userRepository.findUserByEmail(email);
      if (conflictingEmail && conflictingEmail.id !== uid) {
        throw new AppError('This email is already linked to another Kyu-R account. Contact support to resolve the account link.', 409);
      }
      throw error;
    }
  }

  const roles = await roleRepository.findRoleNamesByUserId(uid);
  if (roles.length === 0) {
    await roleRepository.assignRole(uid, Roles.STUDENT, null);
  }

  return user;
}

export async function registerUser({ uid, email, username, displayName }) {
  const existingUsername = await userRepository.findUserByUsername(username);
  if (existingUsername) {
    throw new AppError('Username is already taken.', 409);
  }

  const existingEmail = await userRepository.findUserByEmail(email);
  if (existingEmail) {
    throw new AppError('An account with this email already exists.', 409);
  }

  let user;
  try {
    user = await userRepository.createUser({
      id:           uid,
      email,
      username,
      display_name: displayName,
    });
  } catch (error) {
    if (error?.code === '23505') {
      throw new AppError('Username or email is already in use.', 409);
    }
    throw error;
  }

  await roleRepository.assignRole(uid, Roles.STUDENT, null);

  return user;
}

export async function getUserWithRoles(uid, firebaseUser = {}) {
  const user = await ensureUserProfile({ ...firebaseUser, uid });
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
  const currentRoles = await roleRepository.findRoleNamesByUserId(uid);
  if (currentRoles.includes(Roles.DEVELOPER)) {
    throw new AppError(
      'Remove the Developer role before deleting this account. Another Developer must remain active.',
      409
    );
  }

  const ownedQuizCount = await quizRepository.countOwnedQuizzes(uid);
  if (ownedQuizCount > 0) {
    throw new AppError(
      'Transfer ownership or delete all quizzes you own before deleting your account.',
      409
    );
  }

  // Firebase identity deletion happens first so a failed database cleanup
  // cannot leave a deleted profile with a still-authenticating identity.
  await disconnectUserSockets(uid);
  await clearDeviceSessions(uid);
  await admin.auth().deleteUser(uid);

  // The database RPC is idempotent; retry transient failures because the
  // Firebase identity is already gone and the user cannot submit this again.
  await retryWrite(async () => {
    const { error } = await supabase.rpc('anonymize_deleted_user', {
      p_user_id: uid,
    });
    if (error) throw error;
  });
}