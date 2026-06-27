"use client";

import { useAuth } from "@/src/context/AuthContext";
import SuperAdminDashboard from "@/src/components/dashboard/SuperAdminDashboard";
import AdminDashboard from "@/src/components/dashboard/AdminDashboard";
import UserDashboard from "@/src/components/dashboard/UserDashboard";

export default function DashboardContent() {
  const { user } = useAuth();
  if (!user) return null;

  if (user.role === "superAdmin") return <SuperAdminDashboard />;
  if (user.role === "admin") return <AdminDashboard />;
  return <UserDashboard />;
}
