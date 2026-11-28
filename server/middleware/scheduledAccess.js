import supabase from '../config/supabase.js';
import { isWithinWindow } from '../utils/pstTime.js';
import { Roles } from '../utils/roles.js';

export function scheduledAccess(scope) {
  return async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from('admin_settings')
        .select('value')
        .eq('key', 'scheduled_access')
        .single();

      if (error) throw error;

      const setting = data.value;

      if (setting.enabled === false) return next();
      if (setting.enabled !== true) {
        return res.status(503).json({ message: 'Scheduled Access is misconfigured. Please contact an administrator.' });
      }

      if (!['multiplayer', 'platform_wide'].includes(setting.scope)) {
        return res.status(503).json({ message: 'Scheduled Access is misconfigured. Please contact an administrator.' });
      }

      if (setting.scope !== scope && setting.scope !== 'platform_wide') {
        return next();
      }

      // Developer and Researcher are never blocked by Scheduled Access.
      const highestRole = req.highestRole;
      if (
        highestRole === Roles.DEVELOPER ||
        highestRole === Roles.RESEARCHER
      ) {
        return next();
      }

      if (!isWithinWindow(setting.start_time, setting.end_time)) {
        return res.status(403).json({
          message: 'This feature is currently unavailable outside the scheduled access window.',
        });
      }

      next();
    } catch {
      res.status(500).json({ message: 'Failed to verify scheduled access.' });
    }
  };
}