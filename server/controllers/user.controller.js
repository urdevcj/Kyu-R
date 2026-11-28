import * as userService    from '../services/user.service.js';
import * as roleRepository from '../repositories/role.repository.js';

export async function getOwnProfile(req, res, next) {
  try {
    const user = await userService.getProfile(req.user.uid);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getOwnRoles(req, res, next) {
  try {
    const roles = await roleRepository.findRoleNamesByUserId(req.user.uid);
    res.status(200).json({ roles });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const user = await userService.updateProfile(req.user.uid, req.body);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function changeUsername(req, res, next) {
  try {
    const user = await userService.changeUsername(req.user.uid, req.body.username);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function searchUsers(req, res, next) {
  try {
    const q = String(req.query.q ?? '').trim();
    if (!q) return res.status(200).json({ users: [] });

    const users = await userService.searchUsers(q);
    res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
}

export async function getPublicProfile(req, res, next) {
  try {
    const user = await userService.getUserPublicProfile(req.params.userId);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

// Kept for backwards compatibility — was exported but only called
// internally. Routes use getOwnProfile / getPublicProfile instead.
export async function getProfile(req, res, next) {
  try {
    const user = await userService.getProfile(req.params.userId);
    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}