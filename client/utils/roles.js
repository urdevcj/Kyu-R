export const Roles = {
  DEVELOPER:  "Developer",
  RESEARCHER: "Researcher",
  TEACHER:    "Teacher",
  STUDENT:    "Student",
};

const ROLE_HIERARCHY = [
  Roles.DEVELOPER,
  Roles.RESEARCHER,
  Roles.TEACHER,
  Roles.STUDENT,
];

export function resolveHighestRole(userRoles = []) {
  return ROLE_HIERARCHY.find((role) => userRoles.includes(role)) ?? Roles.STUDENT;
}

export function hasRole(userRoles = [], role) {
  return userRoles.includes(role);
}

export function isAdmin(userRoles = []) {
  const highest = resolveHighestRole(userRoles);
  return highest === Roles.DEVELOPER || highest === Roles.RESEARCHER;
}

export function canAccessAdmin(userRoles = []) {
  return isAdmin(userRoles);
}

export function getRoleLabel(role) {
  return role ?? Roles.STUDENT;
}