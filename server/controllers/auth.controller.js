import * as authService from '../services/auth.service.js';

export async function register(req, res, next) {
  try {
    const { uid, email } = req.user;
    const { username, displayName } = req.body;

    const user = await authService.registerUser({ uid, email, username, displayName });

    res.status(201).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await authService.getUserWithRoles(req.user.uid, req.user);

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
}

export async function deleteAccount(req, res, next) {
  try {
    await authService.deleteAccount(req.user.uid);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}