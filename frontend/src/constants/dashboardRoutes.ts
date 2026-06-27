import type { UserRole } from "../constants/sidebarConfig";

/** Shared dashboard — same URL for all roles */
export const DASHBOARD_HOME = "/auth/dashboard";

/** Role entry URLs — visit these to switch dashboard access (dev/demo) */
export const ROLE_ENTRY_URLS: Record<UserRole, string> = {
  user: "/auth/dashboard/user",
  admin: "/auth/dashboard/admin",
  superAdmin: "/auth/dashboard/super-admin",
};

/** All dashboard sub-routes */
export const DASHBOARD_ROUTES = {
  home: DASHBOARD_HOME,
  todos: "/auth/dashboard/todos",
  profile: "/auth/dashboard/profile",
  departments: "/auth/dashboard/departments",
  payments: "/auth/dashboard/payments",
  plans: "/auth/dashboard/plans",
  users: "/auth/dashboard/users",
  admins: "/auth/dashboard/admins",
  analytics: "/auth/dashboard/analytics",
  settings: "/auth/dashboard/settings",
} as const;

/** Paths used only to switch role — not real pages */
export const ROLE_SWITCH_PATHS = Object.values(ROLE_ENTRY_URLS);

export function isRoleSwitchPath(pathname: string): boolean {
  return ROLE_SWITCH_PATHS.includes(pathname);
}

export function getRoleFromSwitchPath(pathname: string): UserRole | null {
  if (pathname === ROLE_ENTRY_URLS.user) return "user";
  if (pathname === ROLE_ENTRY_URLS.admin) return "admin";
  if (pathname === ROLE_ENTRY_URLS.superAdmin) return "superAdmin";
  return null;
}
