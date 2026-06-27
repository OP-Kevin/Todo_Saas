"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Building2,
  Users,
} from "lucide-react";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { useAuth } from "@/src/context/AuthContext";
import { isSameDepartment } from "@/src/lib/department-utils";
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
  dashboardTableRow,
  dashboardTableHead,
} from "@/src/lib/dashboard-card";

type Department = {
  id: string | number;
  name: string;
  head: string;
  members: number;
  status: string;
};

export default function DepartmentsPage() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [membersOpen, setMembersOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [employeeEmail, setEmployeeEmail] = useState("");
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | number | null>(null);
  const [selectedDepartmentName, setSelectedDepartmentName] = useState("");
  const [memberError, setMemberError] = useState("");
  const [memberSuccess, setMemberSuccess] = useState("");
  const [memberSubmitting, setMemberSubmitting] = useState(false);

  const [createName, setCreateName] = useState("");
  const [createError, setCreateError] = useState("");
  const [createSubmitting, setCreateSubmitting] = useState(false);

  const [selectedDepartmentKey, setSelectedDepartmentKey] = useState<string | number | null>(
    null,
  );
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [editDepartmentName, setEditDepartmentName] = useState("");
  const [editDepartmentHead, setEditDepartmentHead] = useState("");
  const [editDepartmentStatus, setEditDepartmentStatus] = useState("Active");
  const [updateError, setUpdateError] = useState("");
  const [updateSubmitting, setUpdateSubmitting] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDepartments = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get(`/departments`);
      let deptList = Array.isArray(res) ? res : [];
      if (user?.role === "admin") {
        deptList = deptList.filter((d: any) => isSameDepartment(d, user.department));
      }
      const mapped = deptList.map((d: any) => ({
        id: d._id || d.id,
        name: d.name || "",
        head: d.admins && d.admins[0] ? (d.admins[0].name || d.admins[0].email) : "Unassigned",
        members: (d.users || []).length,
        status: d.isPlanActive ? "Active" : "Inactive",
      }));
      setDepartments(mapped);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const openMembersModal = (deptId: string | number) => {
    setEmployeeEmail("");
    setSelectedDepartmentId(deptId);
    const department = departments.find((dept) => String(dept.id) === String(deptId));
    setSelectedDepartmentName(department?.name || "");
    setMemberError("");
    setMemberSuccess("");
    setMembersOpen(true);
  };

  const closeMembersModal = () => {
    setMembersOpen(false);
    setEmployeeEmail("");
    setSelectedDepartmentId(null);
    setSelectedDepartmentName("");
    setMemberError("");
    setMemberSuccess("");
  };

  const openUpdateModal = (department: Department) => {
    setSelectedDepartmentKey(department.id);
    setSelectedDepartment(department);
    setEditDepartmentName(department.name);
    setEditDepartmentHead(department.head);
    setEditDepartmentStatus(department.status);
    setUpdateError("");
    setUpdateOpen(true);
  };

  const closeUpdateModal = () => {
    setUpdateOpen(false);
    setSelectedDepartmentKey(null);
    setSelectedDepartment(null);
    setUpdateError("");
  };

  const openDeleteModal = (department: Department) => {
    setSelectedDepartmentKey(department.id);
    setSelectedDepartment(department);
    setDeleteOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteOpen(false);
    setSelectedDepartmentKey(null);
    setSelectedDepartment(null);
  };

  const handleUpdateDepartment = async () => {
    if (!selectedDepartmentKey) return;

    setUpdateSubmitting(true);
    setUpdateError("");

    try {
      const headVal = editDepartmentHead.trim();
      if (headVal && headVal !== selectedDepartment?.head) {
        // Must be a valid MongoDB ObjectID
        const isMongoId = /^[0-9a-fA-F]{24}$/.test(headVal);
        if (!isMongoId) {
          throw new Error("Department head must be a valid 24-character User MongoDB ID");
        }
        await api.post("/assign-admin", {
          userId: headVal,
          departmentId: String(selectedDepartmentKey).trim(),
        });
      }

      setDepartments((current) =>
        current.map((department) =>
          department.id === selectedDepartmentKey
            ? {
                ...department,
                name: editDepartmentName,
                head: editDepartmentHead,
                status: editDepartmentStatus,
              }
            : department,
        ),
      );

      closeUpdateModal();
    } catch (err) {
      setUpdateError(getApiErrorMessage(err));
    } finally {
      setUpdateSubmitting(false);
    }
  };

  const handleDeleteDepartment = () => {
    if (!selectedDepartmentKey) return;

    setDepartments((current) =>
      current.filter((department) => department.id !== selectedDepartmentKey),
    );

    closeDeleteModal();
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setMemberError("");
    setMemberSuccess("");

    if (!employeeEmail.trim() || !selectedDepartmentName.trim()) {
      setMemberError("Employee email and department name are required.");
      return;
    }

    setMemberSubmitting(true);
    try {
      await api.post("/add-employee", {
        email: employeeEmail.trim(),
        departmentName: selectedDepartmentName.trim(),
      });

      setMemberSuccess("Employee added successfully.");
      setEmployeeEmail("");

      setDepartments((prev) =>
        prev.map((d) => {
          if (String(d.id) === String(selectedDepartmentId)) {
            return { ...d, members: d.members + 1 };
          }
          return d;
        }),
      );
    } catch (err) {
      setMemberError(getApiErrorMessage(err));
    } finally {
      setMemberSubmitting(false);
    }
  };

  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) {
      setCreateError("Department name is required");
      return;
    }

    setCreateSubmitting(true);
    setCreateError("");

    try {
      const res = await api.post("/create-departmant", {
        name: createName.trim(),
      });

      const newDept: Department = {
        id: res._id || res.id || Date.now(),
        name: res.name || createName.trim(),
        head: "Unassigned",
        members: 0,
        status: "Active",
      };

      setDepartments((prev) => [...prev, newDept]);
      setCreateName("");
      setIsOpen(false);
    } catch (err) {
      setCreateError(getApiErrorMessage(err));
    } finally {
      setCreateSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex justify-between items-center">

        <div>
          <h1 className="text-3xl font-bold text-black dark:text-white">
            Departments
          </h1>

          <p className="text-gray-500 dark:text-gray-400">
            Manage organization departments
          </p>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 cursor-pointer  bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl"
        >
          <Plus size={18} />
          Create Department
        </button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">
            Total Departments
          </p>

          <h2 className="text-3xl font-bold text-black dark:text-white mt-2">
            {loading ? "..." : departments.length}
          </h2>
        </div>

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">
            Total Members
          </p>

          <h2 className="text-3xl font-bold text-black dark:text-white mt-2">
            {loading ? "..." : departments.reduce((acc, d) => acc + d.members, 0)}
          </h2>
        </div>

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">
            Active Departments
          </p>

          <h2 className="text-3xl font-bold text-black dark:text-white mt-2">
            {loading ? "..." : departments.filter((d) => d.status === "Active").length}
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
            placeholder="Search Department..."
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
          ) : departments.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-gray-500">
              No departments found.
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
                Department
              </th>

              <th className="text-left p-4 text-black dark:text-white">
                Head
              </th>

              <th className="text-left p-4 text-black dark:text-white">
                Members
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
            {departments.map((department) => (
              <tr
                key={department.id}
                className={dashboardTableRow}
              >
                <td className="p-4">
                  <div className="flex items-center gap-3">

                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      <Building2
                        size={18}
                        className="text-purple-600"
                      />
                    </div>

                    <span className="text-black dark:text-white font-medium">
                      {department.name}
                    </span>

                  </div>
                </td>

                <td className="p-4 text-black dark:text-white">
                  {department.head}
                </td>

                <td className="p-4 text-black dark:text-white">
                  {department.members}
                </td>

                <td className="p-4">
                  <span className="px-3 py-1 bg-green-100 text-green-600 rounded-full text-sm">
                    {department.status}
                  </span>
                </td>

                <td className="p-4">
                  <div className="flex justify-center gap-2 flex-wrap">

                    <button
                      type="button"
                      onClick={() => openMembersModal(department.id)}
                      className="flex items-center cursor-pointer  gap-1.5 px-3 py-2 rounded-lg bg-purple-50 text-purple-600 hover:bg-purple-100 text-sm font-medium"
                    >
                      <Users size={16} />
                      Members
                    </button>

                    <button
                      type="button"
                      onClick={() => openUpdateModal(department)}
                      className={`${dashboardActionBtn} ${dashboardActionBtnSuccess}`}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => openDeleteModal(department)}
                      className={`${dashboardActionBtn} ${dashboardActionBtnDanger}`}
                    >
                      <Trash2 size={16} />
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

      {/* Add Members Modal */}
      {membersOpen && (
        <div className="fixed inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${dashboardModal} max-w-lg w-full`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-black dark:text-white">
                Add Employee
              </h2>
              <button
                type="button"
                onClick={closeMembersModal}
                className="text-gray-500 dark:text-gray-400"
              >
                ✕
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleAddMember}>
              <div>
                <label className="mb-2 block text-card-foreground">
                  Employee Email
                </label>
                <input
                  type="email"
                  value={employeeEmail}
                  onChange={(e) => setEmployeeEmail(e.target.value)}
                  className={dashboardInput}
                  placeholder="employee@example.com"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">
                  Department Name
                </label>
                <select
                  value={selectedDepartmentName}
                  onChange={(e) => {
                    setSelectedDepartmentName(e.target.value);
                    const option = departments.find((dept) => dept.name === e.target.value);
                    setSelectedDepartmentId(option?.id ?? null);
                  }}
                  className={dashboardInput}
                  required
                >
                  <option value="" disabled>
                    Select department
                  </option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              {memberError && (
                <p className="text-sm text-red-600">{memberError}</p>
              )}
              {memberSuccess && (
                <p className="text-sm text-green-600">{memberSuccess}</p>
              )}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeMembersModal}
                  className="app-input w-auto px-5 py-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={memberSubmitting}
                  className="px-5 py-2 bg-purple-600 text-white rounded-xl disabled:opacity-60"
                >
                  {memberSubmitting ? "Saving..." : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Department Modal */}
      {updateOpen && (
        <div className="fixed inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${dashboardModal} max-w-lg w-full`}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-black dark:text-white">
                Update Department
              </h2>
              <button
                type="button"
                onClick={closeUpdateModal}
                disabled={updateSubmitting}
                className="text-gray-500 dark:text-gray-400"
              >
                ✕
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); handleUpdateDepartment(); }} className="space-y-4">
              {updateError && (
                <p className="text-sm text-red-600">{updateError}</p>
              )}

              <div>
                <label className="mb-2 block text-card-foreground">
                  Department Name
                </label>
                <input
                  type="text"
                  value={editDepartmentName}
                  onChange={(e) => setEditDepartmentName(e.target.value)}
                  className={dashboardInput}
                  placeholder="Department name"
                  disabled={updateSubmitting}
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Head (User MongoDB ID)</label>
                <input
                  type="text"
                  value={editDepartmentHead}
                  onChange={(e) => setEditDepartmentHead(e.target.value)}
                  className={dashboardInput}
                  placeholder="MongoDB user _id"
                  disabled={updateSubmitting}
                />
              </div>

              <div>
                <label className="mb-2 block text-card-foreground">Status</label>
                <select
                  value={editDepartmentStatus}
                  onChange={(e) => setEditDepartmentStatus(e.target.value)}
                  className={dashboardInput}
                  disabled={updateSubmitting}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeUpdateModal}
                  disabled={updateSubmitting}
                  className="app-input w-auto px-5 py-2 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateSubmitting}
                  className="px-5 py-2 bg-purple-600 text-white rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {updateSubmitting ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Department Modal */}
      {deleteOpen && (
        <div className="fixed inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className={`${dashboardModal} max-w-md w-full`}>
            <h2 className="text-2xl font-bold text-black dark:text-white mb-3">
              Delete Department
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete department ID{" "}
              {selectedDepartmentKey ?? "-"}?
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                className="app-input w-auto px-5 py-2"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteDepartment}
                className="px-5 py-2 bg-red-600 text-white rounded-xl"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Department Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-background/60 backdrop-blur-sm flex items-center justify-center z-50">

          <div className={`${dashboardModal} max-w-lg w-full`}>

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-black dark:text-white">
                Create Department
              </h2>

              <button
                onClick={() => setIsOpen(false)}
                disabled={createSubmitting}
                className="text-gray-500 dark:text-gray-400"
              >
                ✕
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleCreateDepartment}>

              {createError && (
                <p className="text-sm text-red-600">{createError}</p>
              )}

              <div>
                <label className="mb-2 block text-card-foreground">
                  Department Name
                </label>

                <input
                  type="text"
                  value={createName}
                  onChange={(e) => setCreateName(e.target.value)}
                  className={dashboardInput}
                  placeholder="Development"
                  required
                  disabled={createSubmitting}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={createSubmitting}
                  className="app-input w-auto px-5 py-2 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={createSubmitting}
                  className="px-5 py-2 bg-purple-600 text-white rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {createSubmitting ? "Creating..." : "Create Department"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}
    </div>
  );
}