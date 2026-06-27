"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { sidebarConfig, type UserRole } from "@/src/constants/sidebarConfig";
import {
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  X,
  ListChecks,
} from "lucide-react";
import { useState } from "react";

type SidebarProps = {
  role: UserRole;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  onLogout?: () => void;
};

export default function Sidebar({
  role,
  mobileOpen = false,
  onMobileClose,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = (sidebarConfig[role] ?? []).filter(
    (item) => item.title !== "Logout"
  );

  return (
    <aside
      className={`
        fixed inset-y-0 left-0 z-50 flex h-screen flex-col
        bg-[#18002E] text-white
        border-r border-purple-900/40
        transition-all duration-300 ease-in-out
        lg:static lg:translate-x-0
        ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        ${collapsed ? "w-[4.5rem]" : "w-64"}
      `}
    >
      {/* Logo */}
      <div
        className={`flex shrink-0 flex-col border-b border-purple-900/50 ${
          collapsed ? "items-center gap-2 px-2 py-4" : "h-16 flex-row items-center justify-between px-4"
        }`}
      >
        <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3 min-w-0"}`}>
          {!collapsed && (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-purple-500 to-indigo-600 shadow-lg shadow-purple-900/40">
              <ListChecks size={18} />
            </div>
          )}
          {!collapsed && (
            <span className="truncate text-lg font-bold tracking-tight">TO-DO List</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-8 w-8 items-center justify-center rounded-lg border border-purple-700/60 text-purple-300 transition-colors hover:bg-purple-800/50 hover:text-white lg:flex"
        >
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>

        <button
          type="button"
          onClick={onMobileClose}
          aria-label="Close menu"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-purple-300 transition-colors hover:bg-purple-800/50 hover:text-white lg:hidden"
        >
          <X size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav className={`flex-1 overflow-y-auto ${collapsed ? "px-2 py-4" : "px-3 py-4"}`}>
        {!collapsed && (
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-widest text-purple-400/70">
            Menu
          </p>
        )}

        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/auth/dashboard" && pathname.startsWith(item.href));

            return (
              <li key={item.title}>
                <Link
                  href={item.href}
                  title={collapsed ? item.title : undefined}
                  onClick={onMobileClose}
                  className={`
                    group flex items-center rounded-xl text-sm font-medium transition-all duration-200
                    ${collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5"}
                    ${
                      isActive
                        ? "bg-purple-600 text-white shadow-md shadow-purple-900/50"
                        : "text-purple-200 hover:bg-purple-900/50 hover:text-white"
                    }
                  `}
                >
                  <Icon
                    size={19}
                    className={`shrink-0 ${isActive ? "text-white" : "text-purple-400 group-hover:text-purple-200"}`}
                  />
                  {!collapsed && <span className="truncate">{item.title}</span>}
                  {isActive && !collapsed && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/80" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className={`shrink-0 border-t border-purple-900/50 ${collapsed ? "p-2" : "p-3"}`}>
        <button
          type="button"
          onClick={onLogout}
          title={collapsed ? "Logout" : undefined}
          className={`
            flex w-full items-center rounded-xl text-sm font-medium
            bg-red-500/10 text-red-300 transition-colors
            hover:bg-red-500/20 hover:text-red-200
            ${collapsed ? "justify-center p-2.5" : "gap-3 px-3 py-2.5"}
          `}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
