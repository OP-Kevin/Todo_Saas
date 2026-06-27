"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Shield,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import {
  dashboardActionBtn,
  dashboardActionBtnDanger,
  dashboardActionBtnSuccess,
  dashboardCard,
  dashboardModal,
  dashboardPanel,
  dashboardPanelPadded,
  dashboardInput,
  dashboardSearch,
  dashboardTableHead,
  dashboardTableRow,
} from "@/src/lib/dashboard-card";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { useAuth } from "@/src/context/AuthContext";
import { isSameDepartment } from "@/src/lib/department-utils";

type Admin = { id: string | number; name: string; email: string; department: string; status: string };

export default function AdminsPage() {
  const { user } = useAuth();
  const [updateOpen, setUpdateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editDepartment, setEditDepartment] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [adminsList, setAdminsList] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/users`);
      let usersList = [];
      if (res && typeof res === "object") {
        if (res.success && Array.isArray(res.users)) {
          usersList = res.users;
        } else if (Array.isArray(res)) {
          usersList = res;
        }
      }
      if (user?.role === "admin") {
        usersList = usersList.filter((u: any) => isSameDepartment(u.department, user.department));
      }
      const mapped = usersList
        .filter((u: any) => u.role === 1) // 1 = Admin role
        .map((u: any) => ({
          id: u._id || u.id,
          name: u.name || "",
          email: u.email || "",
          department: u.department ? (u.department.name || "Development") : "Development",
          status: u.isEmailVerified ? "Active" : "Inactive",
        }));
      setAdminsList(mapped);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("AdminsPage useEffect user:", user);
    if (!user) {
      return;
    }
    fetchAdmins();
  }, [user]);

  const openUpdateModal = (admin: Admin) => {
    setSelectedAdmin(admin);
    setEditName(admin.name);
    setEditEmail(admin.email);
    setEditDepartment(admin.department);
    setEditStatus(admin.status);
    setUpdateOpen(true);
  };

  const openDeleteModal = (admin: Admin) => {
    setSelectedAdmin(admin);
    setDeleteOpen(true);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-black dark:text-white">
            Admin Management
          </h1>

          <p className="text-gray-500 dark:text-gray-400">
            Manage platform administrators
          </p>
        </div>

       

      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">
            Total Admins
          </p>

          <h2 className="text-3xl font-bold text-black dark:text-white mt-2">
            {loading ? "..." : adminsList.length}
          </h2>
        </div>

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">
            Active Admins
          </p>

          <h2 className="text-3xl font-bold text-green-600 mt-2">
            {loading ? "..." : adminsList.filter((a) => a.status === "Active").length}
          </h2>
        </div>

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">
            Departments Managed
          </p>

          <h2 className="text-3xl font-bold text-purple-600 mt-2">
            {loading ? "..." : new Set(adminsList.map((a) => a.department)).size}
          </h2>
        </div>

      </div>

      {/* Search */}
      <div className={dashboardPanelPadded}>

        <div className={dashboardSearch}>

          <Search
            size={18}
            className="text-gray-400"
          />

          <input
            type="text"
            placeholder="Search admins..."
            className="ml-2 w-full"
          />

        </div>

      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Table */}
      <div className={dashboardPanel}>
        <div className="max-h-[500px] overflow-y-auto">
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
            </div>
          ) : adminsList.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-gray-500">
              No admins found.
            </div>
          ) : (
            <table className="w-full">

              <thead
                className={`
      ${dashboardTableHead}
      sticky
      top-0
      z-10
      bg-purple-100/80
      dark:bg-slate-900/90
      backdrop-blur-md
    `}
              >
                <tr>

                  <th className="text-left p-4 text-black dark:text-white">
                    Admin
                  </th>

                  <th className="text-left p-4 text-black dark:text-white">
                    Email
                  </th>

                  <th className="text-left p-4 text-black dark:text-white">
                    Department
                  </th>

                  <th className="text-left p-4 text-black dark:text-white">
                    Status
                  </th>

                  <th className="text-center p-4 text-black dark:text-white">
                    Actions
                  </th>

                </tr>
              </thead>

              <tbody>

                {adminsList.map((admin) => (
                  <tr
                    key={admin.id}
                    className={`${dashboardTableRow} transition-all hover:bg-accent-soft/30`}
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="
                      w-10 h-10
                      rounded-full
                      bg-purple-100
                      flex items-center justify-center
                      ">
                          <Shield
                            size={18}
                            className="text-purple-600"
                          />
                        </div>

                        <span className="font-medium text-black dark:text-white">
                          {admin.name}
                        </span>

                      </div>

                    </td>

                    <td className="p-4 text-black dark:text-white">
                      {admin.email}
                    </td>

                    <td className="p-4 text-black dark:text-white">
                      {admin.department}
                    </td>

                    <td className="p-4">

                      <span className="
                    px-3 py-1
                    rounded-full
                    bg-green-100
                    text-green-600
                    text-sm
                    ">
                        {admin.status}
                      </span>

                    </td>

                    <td className="p-4">

                      <div className="flex justify-center gap-2">

                        <button
                          type="button"
                          onClick={() => openUpdateModal(admin)}
                          className={`${dashboardActionBtn} ${dashboardActionBtnSuccess}`}
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openDeleteModal(admin)}
                          className={`${dashboardActionBtn} ${dashboardActionBtnDanger}`}
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>
          )}
        </div>
      </div>

      {/* Update Admin Modal */}
      {updateOpen && selectedAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm p-4">
          <div className={`${dashboardModal} w-full max-w-lg`}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-black dark:text-white">
                Update Admin
              </h2>
              <button
                type="button"
                onClick={() => setUpdateOpen(false)}
                className="text-gray-500 dark:text-gray-400"
              >
                <X size={18} />
              </button>
            </div>

            <form className="space-y-4">
              <div>
                <label className="mb-2 block text-card-foreground">Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className={dashboardInput}
                  placeholder="Full name"
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className={dashboardInput}
                  placeholder="Email address"
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Department</label>
                <input
                  type="text"
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                  className={dashboardInput}
                  placeholder="Department name"
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className={dashboardInput}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setUpdateOpen(false)}
                  className="app-input w-auto px-5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setUpdateOpen(false)}
                  className="rounded-xl bg-purple-600 px-5 py-2 text-white hover:bg-purple-700"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Admin Modal */}
      {deleteOpen && selectedAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm p-4">
          <div className={`${dashboardModal} w-full max-w-md`}>
            <h2 className="mb-3 text-2xl font-bold text-black dark:text-white">
              Delete Admin
            </h2>
            <p className="mb-6 text-gray-600 dark:text-gray-300">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{selectedAdmin.name}</span>? This
              action cannot be undone.
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="app-input w-auto px-5 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="rounded-xl bg-red-600 px-5 py-2 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}