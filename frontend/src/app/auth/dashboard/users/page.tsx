"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Users,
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
  dashboardSelect,
  dashboardTableHead,
  dashboardTableRow,
} from "@/src/lib/dashboard-card";

import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { useAuth } from "@/src/context/AuthContext";
import { isSameDepartment } from "@/src/lib/department-utils";

type DepartmentOption = { id: string | number; name: string };

type User = {
  id: string | number;
  name: string;
  email: string;
  role: string;
  status: string;
  department?: DepartmentOption | null;
};

export default function UsersPage() {
  const { user } = useAuth();
  const [updateOpen, setUpdateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [editDepartment, setEditDepartment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [departmentsError, setDepartmentsError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [stats, setStats] = useState({ totalUsers: 0, activeUsers: 0, inactiveUsers: 0 });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/users`);
      
      // Handle new API response structure with statistics
      let userList = [];
      let totalUsers = 0;
      let activeUsers = 0;
      let inactiveUsers = 0;

      if (res && typeof res === "object") {
        if (res.success && Array.isArray(res.users)) {
          // New API response with statistics
          userList = res.users;
          totalUsers = res.totalUsers || 0;
          activeUsers = res.activeUsers || 0;
          inactiveUsers = res.inactiveUsers || 0;
        } else if (Array.isArray(res)) {
          // Legacy array response - calculate stats
          userList = res;
          totalUsers = userList.length;
          activeUsers = userList.filter((u: any) => u.isEmailVerified).length;
          inactiveUsers = totalUsers - activeUsers;
        }
      }

      // Map users to frontend format
      const mapped = userList.map((u: any) => ({
        id: u._id || u.id,
        name: u.name || "",
        email: u.email || "",
        role: u.role === 2 ? "Super Admin" : u.role === 1 ? "Admin" : "User",
        status: u.isEmailVerified ? "Active" : "Inactive",
        department: u.department
          ? {
              id:
                typeof u.department === "string"
                  ? u.department
                  : u.department._id || u.department.id,
              name: typeof u.department === "string" ? "" : u.department.name || "",
            }
          : null,
      }));
      
      setUsersList(mapped);
      setStats({ totalUsers, activeUsers, inactiveUsers });
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      setDepartmentsLoading(true);
      setDepartmentsError("");
      const res = await api.get(`/departments`);
      const deptList = Array.isArray(res) ? res : [];
      const mapped = deptList.map((d: any) => ({
        id: d._id || d.id,
        name: d.name || "",
      }));
      setDepartments(mapped);
    } catch (err) {
      setDepartmentsError(getApiErrorMessage(err));
    } finally {
      setDepartmentsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, []);

  const filteredUsers = usersList.filter((u) => {
    const matchesSearch =
      !searchTerm ||
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const openUpdateModal = (user: User) => {
    setSelectedUser(user);
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role === "Super Admin" ? "Admin" : user.role); // Role updating only has User/Admin options in select dropdown
    setEditStatus(user.status);
    setEditDepartment(user.department?.id ? String(user.department.id) : "");
    setError("");
    setUpdateOpen(true);
  };

  const openDeleteModal = (user: User) => {
    setSelectedUser(user);
    setDeleteOpen(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setSubmitting(true);
    setError("");

    try {
      const backendRole = editRole === "Super Admin" ? "superAdmin" : editRole.toLowerCase();
      await api.put("/update-user", {
        userId: selectedUser.id,
        role: backendRole,
        departmentId: editDepartment.trim() || undefined,
      });

      // Update local state list to reflect changes
      setUsersList((prev) =>
        prev.map((u) =>
          u.id === selectedUser.id
            ? {
                ...u,
                role: editRole,
                status: editStatus,
                department: departments.find((dept) => String(dept.id) === editDepartment.trim()) || u.department,
              }
            : u
        )
      );

      setUpdateOpen(false);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold text-black dark:text-white">
            Users Management
          </h1>

          <p className="text-gray-500 dark:text-gray-400">
            Manage all platform users
          </p>
        </div>

       
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">

        <div className={dashboardCard}>

          <p className="text-gray-500 dark:text-gray-400">
            Total Users
          </p>

          <h2 className="text-3xl font-bold text-black dark:text-white mt-2">
            {loading ? "..." : stats.totalUsers}
          </h2>

        </div>

        <div className={dashboardCard}>

          <p className="text-gray-500 dark:text-gray-400">
            Active Users
          </p>

          <h2 className="text-3xl font-bold text-green-600 mt-2">
            {loading ? "..." : stats.activeUsers}
          </h2>

        </div>

        <div className={dashboardCard}>

          <p className="text-gray-500 dark:text-gray-400">
            Inactive Users
          </p>

          <h2 className="text-3xl font-bold text-red-600 mt-2">
            {loading ? "..." : stats.inactiveUsers}
          </h2>

        </div>

      </div>

      {/* Search */}
      <div className={dashboardPanelPadded}>

        <div className="flex flex-col gap-4 lg:flex-row">

          <div className={`${dashboardSearch}  w-full`}>
            <Search
              size={18}
              className="text-gray-400"
            />

            <input
              type="text"
              placeholder="Search user..."
              className="
      ml-3
      w-full
      md:h-auto
      flex-1
      bg-transparent
      outline-none
      text-foreground
      placeholder:text-muted
    "
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select className={`${dashboardSelect} w-full md:w-56`} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="all">All Roles</option>
            <option value="User">User</option>
            <option value="Admin">Admin</option>
            {user?.role === "superAdmin" && <option value="Super Admin">Super Admin</option>}
          </select>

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
          ) : filteredUsers.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-gray-500">
              No users found.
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
                  User
                </th>

                <th className="text-left p-4 text-black dark:text-white">
                  Email
                </th>

                <th className="text-left p-4 text-black dark:text-white">
                  Role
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

              {filteredUsers.map((user) => (
                <tr
                  key={user.id}
                  className={`${dashboardTableRow} transition-all duration-300 hover:bg-accent-soft/30`}
                >

                  <td className="p-4">

                    <div className="flex items-center gap-3">

                      <div className="
                    h-10
                    w-10
                    rounded-full
                    bg-purple-100
                    flex
                    items-center
                    justify-center
                    ">
                        <Users
                          size={18}
                          className="text-purple-600"
                        />
                      </div>

                      <span className="font-medium text-black dark:text-white">
                        {user.name}
                      </span>

                    </div>

                  </td>

                  <td className="p-4 text-black dark:text-white">
                    {user.email}
                  </td>

                  <td className="p-4">

                    <span className="
                  px-3
                  py-1
                  rounded-full
                  bg-blue-100
                  text-blue-600
                  text-sm
                  ">
                      {user.role}
                    </span>

                  </td>

                  <td className="p-4">

                    <span
                      className={`
                    px-3 py-1 rounded-full text-sm
                    ${user.status === "Active"
                          ? "bg-green-100 text-green-600"
                          : "bg-red-100 text-red-600"
                        }
                    `}
                    >
                      {user.status}
                    </span>

                  </td>

                  <td className="p-4">

                    <div className="flex justify-center gap-2">

                      <button
                        type="button"
                        onClick={() => openUpdateModal(user)}
                        className={`${dashboardActionBtn} ${dashboardActionBtnSuccess}`}
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() => openDeleteModal(user)}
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

      {/* Update User Modal */}
      {updateOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm p-4">
          <div className={`${dashboardModal} w-full max-w-lg`}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-black dark:text-white">
                Update User
              </h2>
              <button
                type="button"
                onClick={() => setUpdateOpen(false)}
                className="text-gray-500 dark:text-gray-400"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-2 block text-card-foreground">Name (Read-only)</label>
                <input
                  type="text"
                  value={editName}
                  className={`${dashboardInput} bg-gray-50 dark:bg-slate-800 cursor-not-allowed`}
                  disabled
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Email (Read-only)</label>
                <input
                  type="email"
                  value={editEmail}
                  className={`${dashboardInput} bg-gray-50 dark:bg-slate-800 cursor-not-allowed`}
                  disabled
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Role</label>
                <select
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className={dashboardInput}
                  disabled={submitting}
                >
                  <option value="User">User</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Department</label>
                <select
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                  className={dashboardInput}
                  disabled={submitting || departmentsLoading}
                >
                  <option value="" disabled>
                    {departmentsLoading ? "Loading departments..." : "Select department"}
                  </option>
                  {departments.map((department) => (
                    <option key={department.id} value={String(department.id)}>
                      {department.name}
                    </option>
                  ))}
                </select>
                {departmentsError && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {departmentsError}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Status (Read-only)</label>
                <select
                  value={editStatus}
                  className={`${dashboardInput} bg-gray-50 dark:bg-slate-800 cursor-not-allowed`}
                  disabled
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setUpdateOpen(false)}
                  disabled={submitting}
                  className="app-input w-auto px-5 py-2 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-purple-600 px-5 py-2 text-white hover:bg-purple-700 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {deleteOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm p-4">
          <div className={`${dashboardModal} w-full max-w-md`}>
            <h2 className="mb-3 text-2xl font-bold text-black dark:text-white">
              Delete User
            </h2>
            <p className="mb-6 text-gray-600 dark:text-gray-300">
              Are you sure you want to delete{" "}
              <span className="font-semibold">{selectedUser.name}</span>? This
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
