import supabase from '../config/supabase.js';
import { Roles } from '../utils/roles.js';
import { isPanelist, hasDefenseAccess } from '../utils/isPanelist.js';

export async function finalDefenseGuard(req, res, next) {
  try {
    const { data, error } = await supabase
      .from('admin_settings')
      .select('value')
      .eq('key', 'final_defense_mode')
      .single();

    if (error) throw error;

    const enabled = data.value.enabled;

    if (!enabled) return next();

    const { highestRole, userRoles } = req;

    if (highestRole === Roles.RESEARCHER || highestRole === Roles.DEVELOPER) {
      return next();
    }

    if (hasDefenseAccess(userRoles, enabled)) {
      return next();
    }

    res.status(403).json({
      message: 'Multiplayer access is restricted during Final Defense Mode.',
    });
  } catch {
    res.status(500).json({ message: 'Failed to verify Final Defense Mode status.' });
  }
}