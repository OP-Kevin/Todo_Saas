"use client";

import { useState, useEffect } from "react";
import { Plus, X } from "lucide-react";
import { dashboardInput } from "@/src/lib/dashboard-card";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { useAuth } from "@/src/context/AuthContext";
import { isSameDepartment } from "@/src/lib/department-utils";

export default function PlansPage() {
  const { user } = useAuth();
  const [plansList, setPlansList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editMaxUsers, setEditMaxUsers] = useState("");
  const [editDuration, setEditDuration] = useState("");
  const [editFeatures, setEditFeatures] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [maxUsers, setMaxUsers] = useState("");
  const [duration, setDuration] = useState("");
  const [features, setFeatures] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const fetchPlans = async () => {
    try {
      setLoading(true);
      setError("");
      const [plansRes, deptsRes] = await Promise.all([
        api.get("/plans"),
        api.get(`/departments`).catch(() => [])
      ]);

      let deptList = Array.isArray(deptsRes) ? deptsRes : [];
      if (user?.role === "admin") {
        deptList = deptList.filter((dept: any) => isSameDepartment(dept, user.department));
      }
      const planSubscriberCounts: Record<string, number> = {};

      deptList.forEach((dept: any) => {
        if (dept.isPlanActive && dept.planType) {
          const type = dept.planType.toLowerCase();
          planSubscriberCounts[type] = (planSubscriberCounts[type] || 0) + 1;
        }
      });

      const mapped = (plansRes || []).map((p: any) => {
        const nameLower = (p.name || "").toLowerCase();
        return {
          id: p._id || p.id,
          name: p.name || "",
          price: p.price || 0,
          status: "active",
          duration: p.duration || (p.durationDays ? `${p.durationDays} days` : "month"),
          durationDays: p.durationDays || undefined,
          maxUsers: typeof p.maxUsers === "number" ? p.maxUsers : (Number(p.maxUsers) || 10),
          subscribers: planSubscriberCounts[nameLower] || 0,
          features: p.features || [],
        };
      });
      setPlansList(mapped);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Plan Name is required");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const parsedFeatures = features.split(",").map((f) => f.trim()).filter(Boolean);

      // allow numeric or textual maxUsers (e.g. "Unlimited"). Use -1 as sentinel for unlimited.
      let maxUsersValue: number = -1;
      const trimmedMax = String(maxUsers || "").trim();
      if (/^\d+$/.test(trimmedMax)) {
        maxUsersValue = Number(trimmedMax);
      } else if (trimmedMax === "") {
        maxUsersValue = 1;
      } else {
        maxUsersValue = -1; // unlimited or textual
      }

      const res = await api.post("/create-plan", {
        name: name.trim(),
        price: Number(price) || 0,
        maxUsers: maxUsersValue,
        duration: duration.trim() || "1 month",
        features: parsedFeatures,
      });

      const backendPlan = res.plan || res;

      const newPlan = {
        id: backendPlan._id || backendPlan.id || Date.now(),
        name: backendPlan.name || name.trim(),
        price: typeof backendPlan.price === "number" ? backendPlan.price : Number(price) || 0,
        status: "active" as const,
        duration: backendPlan.duration || duration.trim() || "1 month",
        maxUsers: typeof backendPlan.maxUsers === "number" ? backendPlan.maxUsers : maxUsersValue,
        subscribers: 0,
        features: backendPlan.features || parsedFeatures,
      };

      setPlansList((prev) => [...prev, newPlan]);
      setIsOpen(false);
      setName("");
      setPrice("");
      setMaxUsers("");
      setDuration("");
      setFeatures("");
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const totalPlans = plansList.length;
  const totalSubscribers = plansList.reduce((sum, p) => sum + (p.subscribers || 0), 0);
  const totalRevenue = plansList.reduce((sum, p) => sum + (p.subscribers || 0) * (p.price || 0), 0);

  const formatRevenue = (value: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(value);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);
  };

  return (
    <div className="min-h-screen  p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-black dark:text-white">Plans Management</h1>

          <p className="text-gray-400 mt-2">
            Manage subscription plans and pricing.
          </p>
        </div>

        <button
          onClick={() => setIsOpen(true)}
          className="
          flex items-center gap-2
          bg-purple-600
          hover:bg-purple-700
          text-white
          px-5 py-3
          rounded-xl
          cursor-pointer 
          "
        >
          <Plus size={18} />
          Create Plan
        </button>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-5 md:grid-cols-3">
        <div className="dashboard-card">
          <p className="text-muted">Total Plans</p>
          <h2 className="mt-2 text-4xl font-bold text-card-foreground">
            {loading ? "..." : totalPlans}
          </h2>
        </div>

        <div className="dashboard-card">
          <p className="text-muted">Subscribers</p>
          <h2 className="mt-2 text-4xl font-bold text-card-foreground">
            {loading ? "..." : totalSubscribers}
          </h2>
        </div>

        <div className="dashboard-card">
          <p className="text-muted">Revenue</p>
          <h2 className="mt-2 text-4xl font-bold text-card-foreground">
            {loading ? "..." : formatRevenue(totalRevenue)}
          </h2>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Edit Plan Modal */}
      {editOpen && editingPlan && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="dashboard-modal max-w-lg w-full">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-black dark:text-white">Edit Plan</h2>
              <button onClick={() => setEditOpen(false)} disabled={editSubmitting}>
                <X className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setEditSubmitting(true);
                try {
                  const parsedFeatures = editFeatures
                    .split(",")
                    .map((f) => f.trim())
                    .filter(Boolean);

                  // try to parse a numeric durationDays from editDuration if present
                  const maybeDays = parseInt(editDuration, 10);
                  // parse editMaxUsers similarly to create
                  let editMaxUsersValue = -1;
                  const trimmedEditMax = String(editMaxUsers || "").trim();
                  if (/^\d+$/.test(trimmedEditMax)) {
                    editMaxUsersValue = Number(trimmedEditMax);
                  } else if (trimmedEditMax === "") {
                    editMaxUsersValue = 1;
                  } else {
                    editMaxUsersValue = -1;
                  }

                  const body: any = {
                    name: editName.trim(),
                    price: Number(editPrice) || 0,
                    maxUsers: editMaxUsersValue,
                    features: parsedFeatures,
                  };
                  if (!Number.isNaN(maybeDays) && maybeDays > 0) body.durationDays = maybeDays;
                  else body.duration = editDuration.trim() || undefined;

                  const res = await api.put(`/plans/${editingPlan.id}`, body);
                  const updated = res.data || res.plan || res.data?.data || res;

                  setPlansList((prev) => prev.map((p) => (p.id === editingPlan.id ? { ...p, ...updated } : p)));
                  setSuccessMessage("Plan updated successfully");
                  setEditOpen(false);
                } catch (err) {
                  setError(getApiErrorMessage(err));
                } finally {
                  setEditSubmitting(false);
                }
              }}
              className="space-y-4"
            >
              {error && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  {error}
                </div>
              )}

              {successMessage && <div className="mb-2"><div className="rounded-xl bg-green-50 p-3 text-sm text-green-700">{successMessage}</div></div>}

              <input type="text" placeholder="Plan Name" value={editName} onChange={(e) => setEditName(e.target.value)} className={dashboardInput} required disabled={editSubmitting} />
              <input type="number" placeholder="Price (INR)" value={editPrice} onChange={(e) => setEditPrice(e.target.value)} className={dashboardInput} required disabled={editSubmitting} />
              <input type="text" placeholder="Max Users (number or text, e.g. Unlimited)" value={editMaxUsers} onChange={(e) => setEditMaxUsers(e.target.value)} className={dashboardInput} required disabled={editSubmitting} />
              <input type="text" placeholder="Duration (number for days or text)" value={editDuration} onChange={(e) => setEditDuration(e.target.value)} className={dashboardInput} disabled={editSubmitting} />
              <textarea rows={4} placeholder="Features (comma separated)" value={editFeatures} onChange={(e) => setEditFeatures(e.target.value)} className={dashboardInput} disabled={editSubmitting} />

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setEditOpen(false)} disabled={editSubmitting} className="app-input w-auto px-5 py-3 cursor-pointer">Cancel</button>
                <button type="submit" disabled={editSubmitting} className="px-5 py-3 bg-purple-600 text-white rounded-xl">{editSubmitting ? "Saving..." : "Save Changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Plan Modal */}
      {deleteOpen && editingPlan && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="dashboard-modal max-w-md w-full">
            <div className="mb-4">
              <h3 className="text-xl font-bold">Delete Plan</h3>
              <p className="text-sm text-gray-600 mt-2">Are you sure you want to delete the plan "{editingPlan.name}"? This cannot be undone.</p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400 mb-3">{error}</div>
            )}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setDeleteOpen(false)} disabled={deleteSubmitting} className="app-input w-auto px-5 py-3">Cancel</button>
              <button
                type="button"
                onClick={async () => {
                  setDeleteSubmitting(true);
                  try {
                    await api.delete(`/plans/${editingPlan.id}`);
                    setPlansList((prev) => prev.filter((p) => p.id !== editingPlan.id));
                    setSuccessMessage("Plan deleted successfully");
                    setDeleteOpen(false);
                  } catch (err) {
                    setError(getApiErrorMessage(err));
                  } finally {
                    setDeleteSubmitting(false);
                  }
                }}
                disabled={deleteSubmitting}
                className="px-5 py-3 bg-red-600 text-white rounded-xl"
              >
                {deleteSubmitting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex h-32 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
        </div>
      ) : plansList.length === 0 ? (
        <div className="flex h-32 items-center justify-center text-sm text-gray-500">
          No plans found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {plansList.map((plan) => (
            <div key={plan.id} className="dashboard-card-lg flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 blur-3xl pointer-events-none" />

              <div className="relative flex-1 flex flex-col p-6">
                <div className="flex justify-between items-start">
                  <h3 className="text-xl font-bold text-black dark:text-white">{plan.name}</h3>

                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      plan.status === "active" ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                    }`}
                  >
                    {plan.status}
                  </span>
                </div>

                <div className="mt-4">
                  <h2 className="text-4xl font-bold text-black dark:text-white">
                    {formatCurrency(Number(plan.price || 0))}
                  </h2>
                  <p className="text-gray-500 dark:text-gray-400">/ {plan.duration}</p>
                </div>

                <div className="mt-6 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500 dark:text-gray-400">Max Users</span>
                                    <span className="font-semibold text-black dark:text-white">{(plan.maxUsers != null && Number(plan.maxUsers) > 0) ? plan.maxUsers : "Unlimited"}</span>
                  </div>

                  <div>
                    <span className="text-gray-500 dark:text-gray-400">Features</span>
                    <ul className="mt-2 list-disc list-inside text-sm text-gray-700 dark:text-gray-300">
                      {Array.isArray(plan.features) && plan.features.length > 0 ? (
                        plan.features.map((f: string, idx: number) => (
                          <li key={idx}>{f}</li>
                        ))
                      ) : (
                        <li className="text-gray-400">No features</li>
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="border-t border-border/60 px-6 py-4 flex gap-3 bg-card">
                <button
                  className="flex-1 h-12 bg-purple-600 text-white rounded-lg shadow-md"
                  onClick={() => {
                    setEditingPlan(plan);
                    setEditName(plan.name || "");
                    setEditPrice(String(plan.price || ""));
                    setEditMaxUsers(String(plan.maxUsers || ""));
                    setEditDuration(plan.duration || "");
                    setEditFeatures((plan.features || []).join(", "));
                    setEditOpen(true);
                    setSuccessMessage("");
                  }}
                >
                  Edit
                </button>

                <button
                  className="flex-1 h-12 border border-red-500 text-red-500 rounded-lg bg-transparent"
                  onClick={() => {
                    setEditingPlan(plan);
                    setDeleteOpen(true);
                    setSuccessMessage("");
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Plan Modal */}
      {isOpen && (
        <div
          className="
        fixed inset-0
        bg-black/60
        flex items-center justify-center
        z-50
        "
        >
          <div className="dashboard-modal max-w-lg w-full">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-black dark:text-white">Create Plan</h2>

              <button onClick={() => setIsOpen(false)} disabled={submitting}>
                <X className="text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            <form onSubmit={handleCreatePlan} className="space-y-4">
              {error && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  {error}
                </div>
              )}

              <input
                type="text"
                placeholder="Plan Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={dashboardInput}
                required
                disabled={submitting}
              />

              <input
                type="number"
                placeholder="Price (INR)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={dashboardInput}
                required
                disabled={submitting}
              />

              <input
                type="text"
                placeholder="Max Users (number or text, e.g. Unlimited)"
                value={maxUsers}
                onChange={(e) => setMaxUsers(e.target.value)}
                className={dashboardInput}
                required
                disabled={submitting}
              />
              <input
                type="text"
                placeholder="Duration (e.g. 1 month)"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className={dashboardInput}
                required
                disabled={submitting}
              />
              <textarea
                rows={4}
                placeholder="Features (comma separated)"
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
                className={dashboardInput}
                required
                disabled={submitting}
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={submitting}
                  className="app-input w-auto px-5 py-3 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="
                  px-5 py-3
                  bg-purple-600
                  text-white
                  rounded-xl
                  cursor-pointer
                  disabled:opacity-60
                  "
                >
                  {submitting ? "Creating..." : "Create Plan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
