import supabase from '../config/supabase.js';
import { resolveHighestRole } from '../utils/roles.js';

export function authorize(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', req.user.uid);

      if (error) throw error;

      const userRoles = data.map(row => row.role);
      const highestRole = resolveHighestRole(userRoles);

      if (!allowedRoles.includes(highestRole)) {
        return res.status(403).json({ message: 'You do not have permission to perform this action.' });
      }

      req.userRoles   = userRoles;
      req.highestRole = highestRole;

      next();
    } catch {
      res.status(500).json({ message: 'Authorization check failed.' });
    }
  };
}