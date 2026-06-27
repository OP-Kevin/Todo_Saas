"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Search,
  ChevronRight,
  Menu,
  User,
  Settings,
  LogOut,
  HelpCircle,
} from "lucide-react";
import { roleLabels, type AuthUser } from "@/src/constants/sidebarConfig";
import { dashboardPanel } from "@/src/lib/dashboard-card";

type HeaderProps = {
  user: AuthUser;
  onMenuClick?: () => void;
  onLogout?: () => void;
};

const pageTitles: Record<string, string> = {
  "/auth/dashboard": "Dashboard",
  "/auth/dashboard/todos": "Todos",
  "/auth/dashboard/departments": "Departments",
  "/auth/dashboard/plans": "Plans",
  "/auth/dashboard/payments": "Payments",
  "/auth/dashboard/users": "Users",
  "/auth/dashboard/admins": "Admins",
  "/auth/dashboard/analytics": "Analytics",
  "/auth/dashboard/settings": "Settings",
  "/auth/dashboard/profile": "Profile",
};

function getPageTitle(pathname: string) {
  if (pageTitles[pathname]) return pageTitles[pathname];
  const match = Object.entries(pageTitles)
    .filter(([path]) => path !== "/auth/dashboard")
    .find(([path]) => pathname.startsWith(path));
  return match?.[1] ?? "Dashboard";
}

export default function Header({ user, onMenuClick, onLogout }: HeaderProps) {
  const pathname = usePathname();
  const title = getPageTitle(pathname);
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifPortalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(e.target as Node) &&
        (!notifPortalRef.current || !notifPortalRef.current.contains(e.target as Node))
      ) {
        setNotificationsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const notifications = [
    { id: 1, text: "New user registered (testadmin@test.com)", time: "2m ago" },
    { id: 2, text: "Payment received — $49.00 (Starter Plan)", time: "1h ago" },
    { id: 3, text: "3 todos marked complete in 'Development' department", time: "3h ago" },
    { id: 4, text: "New department 'Marketing' created by Kevin", time: "5h ago" },
    { id: 5, text: "New todo 'Design dashboard mockup' assigned to you", time: "1d ago" },
    { id: 6, text: "System maintenance scheduled for Saturday 2:00 AM UTC", time: "2d ago" },
    { id: 7, text: "Workspace billing information updated by owner", time: "3d ago" },
    { id: 8, text: "Workspace backup completed successfully", time: "4d ago" },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-[4.5rem] shrink-0 items-center justify-between border-b border-gray-200 bg-white/95 px-4 shadow-md backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95 dark:shadow-lg dark:shadow-black/30 sm:px-6">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open menu"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-300 text-purple-600 transition-colors hover:bg-gray-50 dark:border-slate-600 dark:text-purple-400 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu size={18} />
        </button>

        <div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <span className="font-medium text-purple-600 dark:text-purple-400">TO-DO LIST</span>
            <ChevronRight size={12} />
            <span>{title}</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-black dark:text-white sm:text-xl">
            {title}
          </h1>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search */}


        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft/50 text-accent shadow-[var(--input-glow)] transition-colors hover:bg-accent-soft"
          >
            <Bell size={18} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-card" />
          </button>

          {notificationsOpen && mounted && createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
              <div
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setNotificationsOpen(false)}
              />
              <div
                ref={notifPortalRef}
                className={`${dashboardPanel} relative z-10 w-full max-w-xl`}
              >
                <div className="flex items-center justify-between border-b border-purple-500/10 px-6 py-4">
                  <p className="text-base font-bold text-card-foreground">Notifications</p>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-muted hover:text-card-foreground cursor-pointer text-lg font-medium transition-colors"
                  >
                    ✕
                  </button>
                </div>
                <ul className="max-h-96 overflow-y-auto divide-y divide-purple-500/10">
                  {notifications.map((n) => (
                    <li
                      key={n.id}
                      className="px-6 py-4 hover:bg-accent-soft/40 transition-colors"
                    >
                      <p className="text-sm font-medium text-card-foreground">{n.text}</p>
                      <p className="mt-1 text-xs text-muted">{n.time}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>,
            document.body
          )}
        </div>

        {/* Profile dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2.5 shadow-[var(--input-glow)] transition-colors hover:bg-accent-soft/50 sm:pr-3"
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="h-8 w-8 rounded-lg object-cover ring-2 ring-purple-100"
              onClick={(e) => {
                // Clicking the avatar should go directly to the profile page.
                e.stopPropagation();
                e.preventDefault();
                setProfileOpen(false);
                setNotificationsOpen(false);
                router.push("/auth/dashboard/profile");
              }}
            />
            <div className="hidden text-left sm:block">
              <p className="text-xs font-semibold leading-tight text-foreground">
                {user.name}
              </p>
              <p className="text-[10px] leading-tight text-accent">
                {roleLabels[user.role]}
              </p>
            </div>
          </button>

          {profileOpen && (
            <div className={`absolute right-0 mt-2 w-56 ${dashboardPanel}`}>
              <div className="border-b border-purple-500/10 bg-accent-soft/30 px-4 py-3">
                <p className="text-sm font-semibold text-card-foreground">{user.name}</p>
                <p className="text-xs text-muted">{user.email}</p>
              </div>
              <div className="p-1.5">
                <Link
                  href="/auth/dashboard/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-card-foreground transition-colors hover:bg-accent-soft/50"
                >
                  <User size={15} className="text-purple-400" />
                  Profile
                </Link>
                <Link
                  href="/auth/dashboard/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-card-foreground transition-colors hover:bg-accent-soft/50"
                >
                  <Settings size={15} className="text-purple-400" />
                  Settings
                </Link>
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-card-foreground transition-colors hover:bg-accent-soft/50"
                >
                  <HelpCircle size={15} className="text-purple-400" />
                  Help & Support
                </button>
              </div>
              <div className="border-t border-purple-500/10 p-1.5">
                <button
                  type="button"
                  onClick={onLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut size={15} />
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
