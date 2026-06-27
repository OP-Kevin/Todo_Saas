"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldX } from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { canAccessRoute, getDefaultDashboardRoute } from "@/src/lib/role-access";

export default function RoleGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const hasAccess = user ? canAccessRoute(user.role, pathname) : false;

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/auth/login");
      return;
    }

    if (!canAccessRoute(user.role, pathname)) {
      router.replace(getDefaultDashboardRoute(user.role));
    }
  }, [user, loading, pathname, router]);

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
      </div>
    );
  }

  if (!user) return null;

  if (!hasAccess) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gray-200 bg-red-50 dark:border-slate-700 dark:bg-red-900/30">
          <ShieldX size={32} className="text-red-500 dark:text-red-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Access Denied</h2>
          <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
            Your role ({user.role}) does not have permission to access this page.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push(getDefaultDashboardRoute(user.role))}
          className="rounded-xl bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
