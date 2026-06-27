import { sidebarConfig, type UserRole } from "@/src/constants/sidebarConfig";
import { isRoleSwitchPath } from "@/src/constants/dashboardRoutes";

/** Backend role enum: USER=0, ADMIN=1, SUPER_ADMIN=2 */
export function mapBackendRole(role: number): UserRole {
  if (role === 1) return "admin";
  if (role === 2) return "superAdmin";
  return "user";
}

export function getAllowedRoutes(role: UserRole): string[] {
  return (sidebarConfig[role] ?? [])
    .filter((item) => item.href !== "#" && item.title !== "Logout")
    .map((item) => item.href);
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (isRoleSwitchPath(pathname)) return true;

  const allowed = getAllowedRoutes(role);

  return allowed.some((href) => {
    if (href === "/auth/dashboard") {
      return pathname === "/auth/dashboard";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  });
}

export function getDefaultDashboardRoute(_role: UserRole): string {
  return "/auth/dashboard";
}
