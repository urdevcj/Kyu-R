import supabase from '../config/supabase.js';
import { Roles } from '../utils/roles.js';
import { hasDefenseAccess } from '../utils/isPanelist.js';
import { isUserAllowlisted } from '../repositories/testingAllowlist.repository.js';

export async function finalDefenseGuard(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('admin_settings')
      .select('value')
      .eq('key', 'final_defense_mode')
      .single();

    if (error) throw error;

    const enabled = data.value?.enabled;
    if (typeof enabled !== 'boolean') {
      return res.status(503).json({ message: 'Final Defense Mode is misconfigured. Please contact an administrator.' });
    }

    if (enabled === false) return next();

    const { highestRole, userRoles } = req;

    if (highestRole === Roles.RESEARCHER || highestRole === Roles.DEVELOPER) {
      return next();
    }

    if (hasDefenseAccess(userRoles, enabled) || await isUserAllowlisted(req.user.uid)) {
      return next();
    }

    res.status(403).json({
      code: 'FINAL_DEFENSE_RESTRICTED',
      message: 'Multiplayer access is restricted during Final Defense Mode. Contact an administrator if you need testing access.',
    });
  } catch {
    res.status(500).json({ message: 'Failed to verify Final Defense Mode status.' });
  }
}