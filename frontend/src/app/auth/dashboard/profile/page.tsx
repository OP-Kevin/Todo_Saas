"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  Phone,
  Calendar,
  Shield,
  User,
  Pencil,
  Lock,
} from "lucide-react";
import {
  dashboardBtnPrimary,
  dashboardBtnSecondary,
  dashboardCardLg,
  dashboardModal,
  dashboardPageBg,
  dashboardSubtitle,
  dashboardTitle,
} from "@/src/lib/dashboard-theme";
import { DASHBOARD_ROUTES } from "@/src/constants/dashboardRoutes";
import { useAuth } from "@/src/context/AuthContext";

export default function ProfilePage() {
  const [activeModal, setActiveModal] = useState<"photo" | "edit" | "password" | null>(null);
  const { user: authUser } = useAuth();

  const user = {
    name: authUser?.name ?? "Kevin Prajapati",
    email: authUser?.email ?? "kevin@gmail.com",
    phone: "+91 9876543210",
    role: authUser?.role === "superAdmin" ? "Super Admin" : authUser?.role === "admin" ? "Admin" : "User",
    department: "Development",
    joinedAt: "29 May 2026",
    image: authUser?.avatar ?? "https://i.pravatar.cc/200",
  };

  return (
    <div className={`${dashboardPageBg} min-h-screen px-4 py-6 sm:px-6 sm:py-8`}>
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={dashboardTitle}>My Profile</h1>

          <p className={dashboardSubtitle}>
            View and manage your account information
          </p>
        </div>

        <Link
          href={DASHBOARD_ROUTES.home}
          className={`${dashboardBtnSecondary} inline-flex items-center justify-center px-4 py-2 text-sm font-medium`}
        >
          Back to Dashboard
        </Link>
      </div>

      {/* Profile Card */}
      <div className={dashboardCardLg}>
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Left */}
          <div className="flex flex-col items-center">

            <img
              src={user.image}
              alt={user.name}
              className="h-36 w-36 rounded-full object-cover border-4 border-accent"
            />

            <button
              type="button"
              onClick={() => setActiveModal("photo")}
              className="mt-4 rounded-xl bg-accent px-4 py-2 text-white hover:opacity-90"
            >
              Change Photo
            </button>

          </div>

          {/* Right */}
          <div className="flex-1">

            <div className="flex items-center gap-3">

              <h2 className="text-3xl font-bold text-card-foreground">
                {user.name}
              </h2>

            </div>

            <div className="mt-8 grid md:grid-cols-2 gap-6">

              <div className="flex items-center gap-3">
                <Mail
                  size={18}
                  className="text-accent"
                />

                <div>
                  <p className="text-muted text-sm">
                    Email
                  </p>

                  <p className="font-medium text-card-foreground">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone
                  size={18}
                  className="text-accent"
                />

                <div>
                  <p className="text-muted text-sm">
                    Phone
                  </p>

                  <p className="font-medium text-card-foreground">
                    {user.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Shield
                  size={18}
                  className="text-accent"
                />

                <div>
                  <p className="text-muted text-sm">
                    Role
                  </p>

                  <p className="font-medium text-card-foreground">
                    {user.role}
                  </p>
                </div>
              </div>

              {user.role === "Admin" && (
                <div className="flex items-center gap-3">

                  <User
                    size={18}
                    className="text-accent"
                  />

                  <div>
                    <p className="text-muted text-sm">
                      Department
                    </p>

                    <p className="font-medium text-card-foreground">
                      {user.department}
                    </p>
                  </div>

                </div>
              )}

              <div className="flex items-center gap-3">

                <Calendar
                  size={18}
                  className="text-accent"
                />

                <div>
                  <p className="text-muted text-sm">
                    Joined
                  </p>

                  <p className="font-medium text-card-foreground">
                    {user.joinedAt}
                  </p>
                </div>

              </div>

            </div>

            {/* Buttons */}
            <div className="mt-10 flex flex-wrap gap-4">

              <button
                type="button"
                onClick={() => setActiveModal("edit")}
                className={`${dashboardBtnPrimary} inline-flex items-center gap-2 px-5 py-3`}
              >
                <Pencil size={18} />
                Edit Profile
              </button>

              <button
                type="button"
                onClick={() => setActiveModal("password")}
                className={`${dashboardBtnSecondary} inline-flex items-center gap-2 px-5 py-3`}
              >
                <Lock size={18} />
                Change Password
              </button>

            </div>

          </div>

        </div>

      </div>

      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className={`${dashboardModal} w-full max-w-2xl`}>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-card-foreground">
                  {activeModal === "photo" && "Change Profile Photo"}
                  {activeModal === "edit" && "Edit Profile"}
                  {activeModal === "password" && "Change Password"}
                </h2>
                <p className="text-sm text-muted">
                  {activeModal === "photo" && "Upload a new avatar for your profile."}
                  {activeModal === "edit" && "Update your profile details."}
                  {activeModal === "password" && "Update your account password."}
                </p>
              </div>
              <button type="button" onClick={() => setActiveModal(null)} className="text-muted">
                ✕
              </button>
            </div>

            {activeModal === "photo" && (
              <div className="space-y-4">
                <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-slate-700 dark:bg-slate-900">
                  <img
                    src={user.image}
                    alt="Profile"
                    className="h-20 w-20 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-card-foreground">Current avatar</p>
                    <p className="text-sm text-muted">Paste a new image URL to update your photo.</p>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">Photo URL</label>
                  <input
                    type="text"
                    placeholder="https://example.com/avatar.jpg"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            {activeModal === "edit" && (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">Full Name</label>
                  <input
                    type="text"
                    defaultValue={user.name}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">Email</label>
                  <input
                    type="email"
                    defaultValue={user.email}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">Phone</label>
                  <input
                    type="text"
                    defaultValue={user.phone}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">Department</label>
                  <input
                    type="text"
                    defaultValue={user.department}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            {activeModal === "password" && (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">Current Password</label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-card-foreground">Confirm Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-black outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-gray-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="rounded-xl bg-accent px-5 py-3 text-sm font-medium text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}


