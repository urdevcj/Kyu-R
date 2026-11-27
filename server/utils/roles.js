export const Roles = Object.freeze({
  DEVELOPER:  'Developer',
  RESEARCHER: 'Researcher',
  TEACHER:    'Teacher',
  STUDENT:    'Student',
});

export const ROLE_HIERARCHY = Object.freeze([
  Roles.DEVELOPER,
  Roles.RESEARCHER,
  Roles.TEACHER,
  Roles.STUDENT,
]);

export function resolveHighestRole(userRoles) {
  return ROLE_HIERARCHY.find(role => userRoles.includes(role)) ?? Roles.STUDENT;
}