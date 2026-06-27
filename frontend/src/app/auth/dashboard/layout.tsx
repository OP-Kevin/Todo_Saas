"use client";

import { Suspense, useState, type ReactNode } from "react";
import Sidebar from "@/src/components/dashboard/Sidebar";
import Header from "@/src/components/dashboard/Header";
import RoleGuard from "@/src/components/dashboard/RoleGuard";
import { AuthProvider, useAuth } from "@/src/context/AuthContext";

function DashboardShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, loading, logout } = useAuth();

  if (loading || !user) {
    return (
      <div className="dashboard-page-bg flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="dashboard-page-bg flex h-screen overflow-hidden">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar
        role={user.role}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        onLogout={logout}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header user={user} onMenuClick={() => setMobileOpen(true)} onLogout={logout} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <RoleGuard>{children}</RoleGuard>
        </main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="dashboard-page-bg flex h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
        </div>
      }
    >
      <AuthProvider>
        <DashboardShell>{children}</DashboardShell>
      </AuthProvider>
    </Suspense>
  );
}
