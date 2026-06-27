import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  CheckSquare,
  Building2,
  CreditCard,
  User,
  Users,
  Shield,
  BarChart3,
  Settings,
  Package,
  LogOut,
} from "lucide-react";
import { DASHBOARD_ROUTES } from "@/src/constants/dashboardRoutes";

export type UserRole = "user" | "admin" | "superAdmin";

export type DepartmentRef = {
  _id?: string;
  id?: string;
  name?: string;
};

export type SidebarItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

export type SidebarConfig = Record<UserRole, SidebarItem[]>;

export const sidebarConfig: SidebarConfig = {
  user: [
    { title: "Dashboard", href: DASHBOARD_ROUTES.home, icon: LayoutDashboard },
    { title: "My Todos", href: DASHBOARD_ROUTES.todos, icon: CheckSquare },
    { title: "Profile", href: DASHBOARD_ROUTES.profile, icon: User },
    { title: "Settings", href: DASHBOARD_ROUTES.settings, icon: Settings },
    { title: "Logout", href: "#", icon: LogOut },
  ],

  admin: [
    { title: "Dashboard", href: DASHBOARD_ROUTES.home, icon: LayoutDashboard },
    { title: "Todos", href: DASHBOARD_ROUTES.todos, icon: CheckSquare },
    { title: "Departments", href: DASHBOARD_ROUTES.departments, icon: Building2 },
    // { title: "Payments", href: DASHBOARD_ROUTES.payments, icon: CreditCard },
    { title: "Users", href: DASHBOARD_ROUTES.users, icon: Users },
    { title: "Profile", href: DASHBOARD_ROUTES.profile, icon: User },
    { title: "Settings", href: DASHBOARD_ROUTES.settings, icon: Settings },
    { title: "Logout", href: "#", icon: LogOut },
  ],

  superAdmin: [
    { title: "Dashboard", href: DASHBOARD_ROUTES.home, icon: LayoutDashboard },
    { title: "Todos", href: DASHBOARD_ROUTES.todos, icon: CheckSquare },
    { title: "Departments", href: DASHBOARD_ROUTES.departments, icon: Building2 },
    { title: "Plans", href: DASHBOARD_ROUTES.plans, icon: Package },
    // { title: "Payments", href: DASHBOARD_ROUTES.payments, icon: CreditCard },
    { title: "Users", href: DASHBOARD_ROUTES.users, icon: Users },
    { title: "Admins", href: DASHBOARD_ROUTES.admins, icon: Shield },
    { title: "Analytics", href: DASHBOARD_ROUTES.analytics, icon: BarChart3 },
    { title: "Settings", href: DASHBOARD_ROUTES.settings, icon: Settings },
    { title: "Logout", href: "#", icon: LogOut },
  ],
};

export type AuthUser = {
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  id?: string;
  department?: DepartmentRef;
};

/** Mock auth user — replace with real auth data after login */
export const mockUser: AuthUser = {
  name: "Kevin",
  email: "kevin@TO-DO.io",
  role: "superAdmin",
  avatar: "https://i.pravatar.cc/100?img=12",
};

export const roleLabels: Record<UserRole, string> = {
  user: "User",
  admin: "Admin",
  superAdmin: "Super Admin",
};
