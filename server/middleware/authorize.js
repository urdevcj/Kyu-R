import supabase from '../config/supabase.js';
import { resolveHighestRole } from '../utils/roles.js';

export function authorize(...allowedRoles) {
  return async (req, res, next) => {
    try {
      // Resolve the authoritative role set from the authenticated Firebase UID.
      // Never accept role claims supplied by the browser.
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', req.user.uid)
        .maybeSingle();

      if (error) throw error;

      const userRoles = data?.role ?? [];
      const highestRole = resolveHighestRole(userRoles);
      const isAllowed = allowedRoles.some((role) => userRoles.includes(role));

      if (!isAllowed) {
        return res.status(403).json({ message: 'You do not have permission to perform this action.' });
      }

      req.userRoles = userRoles;
      req.highestRole = highestRole;
      next();
    } catch {
      res.status(500).json({ message: 'Authorization check failed.' });
    }
  };
}