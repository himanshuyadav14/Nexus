export const ROLES = {
  OWNER: "OWNER",
  ADMIN: "ADMIN",
  MEMBER: "MEMBER",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

// Role hierarchy — higher index = more permissions
export const ROLE_HIERARCHY: Role[] = [
  ROLES.MEMBER,
  ROLES.ADMIN,
  ROLES.OWNER,
];

/**
 * Check if a role has at least the required minimum role.
 * e.g., hasMinimumRole("ADMIN", "MEMBER") → true
 */
export const hasMinimumRole = (
  userRole: Role,
  minimumRole: Role
): boolean => {
  return ROLE_HIERARCHY.indexOf(userRole) >= ROLE_HIERARCHY.indexOf(minimumRole);
};
