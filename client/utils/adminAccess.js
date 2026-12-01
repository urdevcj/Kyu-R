import { Roles } from "./roles";
import { ROUTES } from "./constants";

const ROLE_HIERARCHY = [Roles.DEVELOPER, Roles.RESEARCHER, Roles.TEACHER, Roles.STUDENT];

export const ADMIN_ROUTE_ACCESS = [
  { href: ROUTES.ADMIN, minRole: Roles.RESEARCHER },
  { href: ROUTES.ADMIN_ANNOUNCEMENTS, minRole: Roles.RESEARCHER },
  { href: ROUTES.ADMIN_USERS, minRole: Roles.DEVELOPER },
  { href: ROUTES.ADMIN_SUBJECTS, minRole: Roles.RESEARCHER },
  { href: ROUTES.ADMIN_LANGUAGES, minRole: Roles.RESEARCHER },
  { href: ROUTES.ADMIN_SETTINGS, minRole: Roles.DEVELOPER },
  { href: ROUTES.ADMIN_REPORTS, minRole: Roles.RESEARCHER },
  { href: ROUTES.ADMIN_RESEARCH, minRole: Roles.RESEARCHER },\n  { href: ROUTES.ADMIN_RESEARCHERS, minRole: Roles.RESEARCHER },
];

export function hasMinimumRole(highestRole, minRole) {
  const userIndex = ROLE_HIERARCHY.indexOf(highestRole);
  const minimumIndex = ROLE_HIERARCHY.indexOf(minRole);
  return userIndex !== -1 && minimumIndex !== -1 && userIndex <= minimumIndex;
}

export function getAdminRouteAccess(pathname) {
  return ADMIN_ROUTE_ACCESS.find(({ href }) =>
    href === ROUTES.ADMIN
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`)
  ) ?? null;
}

export function canAccessAdminRoute(highestRole, pathname) {
  const access = getAdminRouteAccess(pathname);
  return Boolean(access && hasMinimumRole(highestRole, access.minRole));
}
