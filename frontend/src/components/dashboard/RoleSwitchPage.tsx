"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/src/context/AuthContext";
import {
  DASHBOARD_HOME,
  getRoleFromSwitchPath,
} from "@/src/constants/dashboardRoutes";

export default function RoleSwitchPage() {
  const pathname = usePathname();
  const router = useRouter();
  const { switchRole, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    const role = getRoleFromSwitchPath(pathname);
    if (role) {
      switchRole(role);
    }

    router.replace(DASHBOARD_HOME);
  }, [loading, pathname, router, switchRole]);

  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
    </div>
  );
}
