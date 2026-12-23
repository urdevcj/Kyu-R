    import * as adminService        from '../services/admin.service.js';
import * as panelistService     from '../services/panelist.service.js';
import * as testingAllowlistRep from '../repositories/testingAllowlist.repository.js';
import { resolveAvatarFallbacks } from '../services/avatarFallback.service.js';

export async function getSettings(req, res, next) {
  try {
    const settings = await adminService.getSettings();
    res.status(200).json({ settings });
  } catch (error) {
    next(error);
  }
}


export async function getLanServerConfig(req, res, next) {
  try {
    const config = await adminService.getLanServerConfig();
    res.status(200).json({ config });
  } catch (error) {
    next(error);
  }
}

export async function updateLanServerConfig(req, res, next) {
  try {
    const config = await adminService.updateLanServerConfig(req.body, req.user.uid);
    res.status(200).json({ config });
  } catch (error) {
    next(error);
  }
}

export async function getActiveRoomCount(req, res, next) {
  try {
    const activeRooms = await adminService.getActiveRoomCount();
    res.status(200).json({ activeRooms });
  } catch (error) {
    next(error);
  }
}

export async function getScheduledAccess(req, res, next) {
  try {
    const scheduledAccess = await adminService.getScheduledAccess();
    res.status(200).json(scheduledAccess);
  } catch (error) {
    next(error);
  }
}

export async function getFinalDefenseMode(req, res, next) {
  try {
    const status = await adminService.getFinalDefenseMode();
    res.status(200).json(status);
  } catch (error) {
    next(error);
  }
}

export async function updateRoomQuestionMinimum(req, res, next) {
  try {
    const setting = await adminService.updateRoomQuestionMinimum(req.body.minimum, req.user.uid);
    res.status(200).json({ setting });
  } catch (error) {
    next(error);
  }
}

export async function updateRoomCaps(req, res, next) {
  try {
    const setting = await adminService.updateRoomCaps(req.body, req.user.uid);
    res.status(200).json({ setting });
  } catch (error) {
    next(error);
  }
}

export async function updateScheduledAccess(req, res, next) {
  try {
    const setting = await adminService.updateScheduledAccess(req.body, req.user.uid);
    res.status(200).json(setting.value);
  } catch (error) {
    next(error);
  }
}

export async function toggleFinalDefenseMode(req, res, next) {
  try {
    const setting = await adminService.toggleFinalDefenseMode(
      req.body.enabled,
      req.user.uid
    );
    res.status(200).json({ setting });
  } catch (error) {
    next(error);
  }
}

export async function grantRole(req, res, next) {
  try {
    await adminService.grantRole(req.body.userId, req.body.role, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function revokeRole(req, res, next) {
  try {
    await adminService.revokeRole(req.body.userId, req.body.role, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function replaceRole(req, res, next) {
  try {
    await adminService.replaceRole(req.body.userId, req.body.fromRole, req.body.toRole, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function deleteUserAccount(req, res, next) {
  try {
    if (req.body?.confirmation !== 'DELETE') {
      return res.status(400).json({ code: 'CONFIRMATION_REQUIRED', message: 'Type DELETE to confirm account deletion.' });
    }
    const result = await adminService.deleteUserAccount(req.params.userId, req.user.uid);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getUserGameHistory(req, res, next) {
  try {
    const history = await adminService.getUserGameHistory(req.params.userId, req.query.limit);
    res.status(200).json({ history });
  } catch (error) {
    next(error);
  }
}

export async function deleteCompletedGameSession(req, res, next) {
  try {
    const result = await adminService.deleteCompletedGameSession(req.params.sessionId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function deleteUserGameHistory(req, res, next) {
  try {
    const result = await adminService.deleteUserGameHistory(req.params.userId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function searchUsers(req, res, next) {
  try {
    const users = await adminService.searchUsers(req.query.q);
    res.status(200).json({ users });
  } catch (error) {
    next(error);
  }
}

export async function getUserRoles(req, res, next) {
  try {
    const roles = await adminService.getUserRoles(req.params.userId);
    res.status(200).json({ roles });
  } catch (error) {
    next(error);
  }
}

export async function getPanelists(req, res, next) {
  try {
    const panelists = await panelistService.getPanelists();
    res.status(200).json({ panelists });
  } catch (error) {
    next(error);
  }
}

export async function assignPanelist(req, res, next) {
  try {
    await panelistService.assignPanelist(req.body.userId, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function revokePanelist(req, res, next) {
  try {
    await panelistService.revokePanelist(req.body.userId, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function getAllowlist(req, res, next) {
  try {
    const allowlist = (await testingAllowlistRep.findAllowlistEntries()).filter(
      (entry) => !String(entry.users?.email ?? '').toLowerCase().endsWith('@deleted.invalid')
    );
    const fallbacks = await resolveAvatarFallbacks(allowlist.map((entry) => entry.users).filter(Boolean));
    const enrichedAllowlist = allowlist.map((entry) => ({
      ...entry,
      users: entry.users ? {
        username: entry.users.username,
        display_name: entry.users.display_name,
        avatar_url: entry.users.avatar_url,
        googlePhotoUrl: fallbacks.get(String(entry.users.id))?.googlePhotoUrl ?? null,
      } : null,
    }));
    res.status(200).json({ allowlist: enrichedAllowlist });
  } catch (error) {
    next(error);
  }
}

export async function addToAllowlist(req, res, next) {
  try {
    await testingAllowlistRep.addToAllowlist(req.body.userId, req.user.uid);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function removeFromAllowlist(req, res, next) {
  try {
    await testingAllowlistRep.removeFromAllowlist(req.body.userId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}