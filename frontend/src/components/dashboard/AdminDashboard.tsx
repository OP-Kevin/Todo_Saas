"use client";

import {
  Users,
  CheckSquare,
  IndianRupee,
  ArrowUpRight,
  Clock,
  MoreHorizontal,
  BarChart3,
} from "lucide-react";
import { useState, useEffect } from "react";
import StatCard from "@/src/components/dashboard/StatCard";
import { roleLabels } from "@/src/constants/sidebarConfig";
import { useAuth } from "@/src/context/AuthContext";
import { useRouter } from "next/navigation";
import { api } from "@/src/lib/api-client";
import { DepartmentRef, isSameDepartment } from "@/src/lib/department-utils";
import {
  buildWeeklyChartHeights,
  buildWeeklyTodoCounts,
  SAMPLE_WEEKLY_TODO_POINTS,
} from "@/src/lib/dashboard-chart";

interface Todo {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  status: string;
  date?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  user?: { _id?: string; id?: string; name?: string; email?: string };
  department?: DepartmentRef;
}

interface Activity {
  id: number;
  action: string;
  detail: string;
  time: string;
}

interface Department {
  _id?: string;
  id?: string;
  name: string;
  admins?: { name: string; email: string }[];
  users?: { name: string; email: string }[];
  isPlanActive?: boolean;
  planType?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [myDepartment, setMyDepartment] = useState<Department | null>(null);
  const [stats, setStats] = useState<{
    totalUsers: string | number;
    departments: string | number;
    revenue: string;
    activeTodos: number;
    completedTodos: number;
  }>({
    totalUsers: "...",
    departments: "...",
    revenue: "...",
    activeTodos: 0,
    completedTodos: 0,
  });
  const [activities, setActivities] = useState<Activity[]>([]);

  // Fetch department todos for the admin view.
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        const data = await api.get("/all?limit=5");
        setTodos(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        setTodos([]);
        const errorWithStatus = err as { status?: number };
        if (errorWithStatus.status !== 404 && errorWithStatus.status !== 403) {
          console.error("Failed to load todos:", err);
        }
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchTodos();
    }
  }, [user]);

  // Fetch department-specific stats
  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      try {
        const res = await api.get(`/departments`);
        const depts = Array.isArray(res) ? (res as Department[]) : [];

        const myDept = user?.department
          ? depts.find((d: Department) => isSameDepartment(d, user.department))
          : depts.find((d: Department) =>
              (d.admins || []).some((admin: { email: string }) => admin.email === user?.email)
            );

        setMyDepartment(myDept || null);

        if (myDept) {
          const totalUsersCount = (myDept.users || []).length + (myDept.admins || []).length;
          let price = 29;
          if (myDept.planType === "Starter") price = 9;
          else if (myDept.planType === "Enterprise") price = 99;
          else if (myDept.planType === "Pro") price = 29;

          // Filter todos by department
          const deptTodos = todos.filter((t) => isSameDepartment(t.department, myDept));
          const activeTodos = deptTodos.filter((t) => (t.status || "").toLowerCase() !== "completed").length;
          const completedTodos = deptTodos.filter((t) => (t.status || "").toLowerCase() === "completed").length;

          setStats({
            totalUsers: totalUsersCount,
            departments: 1,
            revenue: myDept.isPlanActive ? `₹${price}` : "₹0",
            activeTodos,
            completedTodos,
          });
        } else {
          setStats({
            totalUsers: 0,
            departments: 0,
            revenue: "₹0",
            activeTodos: 0,
            completedTodos: 0,
          });
        }
      } catch (err) {
        console.error("Failed to load department stats:", err);
      }
    };

    if (user && todos.length > -1) {
      fetchStats();
    }
  }, [user, todos]);

  // Fetch department-specific activities
  useEffect(() => {
    const fetchActivities = async () => {
      if (!user || !myDepartment) return;
      try {
        interface ActivityItem {
          date: Date;
          action: string;
          detail: string;
        }
        const list: ActivityItem[] = [];

        // Department created
        if (myDepartment.createdAt) {
          list.push({
            date: new Date(myDepartment.createdAt),
            action: "Department created",
            detail: myDepartment.name,
          });
        }

        // Plan activated
        if (myDepartment.isPlanActive && myDepartment.planType && myDepartment.updatedAt) {
          list.push({
            date: new Date(myDepartment.updatedAt),
            action: "Payment received",
            detail: `$${myDepartment.planType === "Starter" ? 9 : myDepartment.planType === "Enterprise" ? 99 : 29}.00 — ${myDepartment.planType} Plan`,
          });
        }

        // Department todos completed
        const deptTodos = todos.filter((t) => isSameDepartment(t.department, myDepartment));
        deptTodos.forEach((t: Todo) => {
          const isCompleted = (t.status || "").toLowerCase() === "completed";
          if (isCompleted && t.updatedAt) {
            list.push({
              date: new Date(t.updatedAt),
              action: "Todo completed",
              detail: t.title,
            });
          } else if (t.createdAt) {
            list.push({
              date: new Date(t.createdAt),
              action: "Todo created",
              detail: t.title,
            });
          }
        });

        // Department members
        (myDepartment.users || []).forEach((u) => {
          list.push({
            date: new Date(myDepartment.updatedAt || new Date()),
            action: "Team member added",
            detail: u.email,
          });
        });

        list.sort((a, b) => b.date.getTime() - a.date.getTime());

        const formatRelativeTime = (date: Date) => {
          const diffMs = Date.now() - date.getTime();
          const diffMins = Math.floor(diffMs / 60000);
          if (diffMins < 1) return "Just now";
          if (diffMins < 60) return `${diffMins} min ago`;
          const diffHours = Math.floor(diffMins / 60);
          if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
          const diffDays = Math.floor(diffHours / 24);
          return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
        };

        const topActivities = list.slice(0, 4).map((item, idx) => ({
          id: idx + 1,
          action: item.action,
          detail: item.detail,
          time: formatRelativeTime(item.date),
        }));

        while (topActivities.length < 4) {
          topActivities.push({
            id: topActivities.length + 1,
            action: "Department active",
            detail: "No recent events",
            time: "Now",
          });
        }

        setActivities(topActivities);
      } catch (err) {
        console.error("Failed to build activities feed:", err);
      }
    };

    if (!loading && user && myDepartment) {
      fetchActivities();
    }
  }, [todos, loading, user, myDepartment]);

  const weeklyTodoPoints = buildWeeklyTodoCounts(
    todos.filter((t) => isSameDepartment(t.department, myDepartment)),
  );
  const useSampleFallback = !loading && todos.length === 0;
  const displayPoints = useSampleFallback ? SAMPLE_WEEKLY_TODO_POINTS : weeklyTodoPoints;
  const chartPoints = buildWeeklyChartHeights(displayPoints);
  const showSampleLabel = !loading && todos.length === 0;

  if (!user) return null;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Welcome banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-purple-600">
            {roleLabels[user.role]} · TO-DO LIST
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">
            Welcome back, {user.name}
          </h2>
          <p className="mt-1.5 text-sm text-muted">
            Here&apos;s an overview of your department&apos;s activity today.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push("/auth/dashboard/todos")}
          className="inline-flex cursor-pointer h-10 items-center gap-2 self-start rounded-xl bg-purple-600 px-4 text-sm font-semibold text-white shadow-md shadow-purple-600/25 transition-colors hover:bg-purple-700"
        >
          <CheckSquare size={16} />
          New Todo
        </button>
        {/* Create Department action removed from dashboard; use Departments page directly */}
      </div>

      {/* Stat cards - Department stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Department Users"
          value={String(stats.totalUsers)}
          growth=""
          color="purple"
          icon={Users}
        />
        <StatCard
          title="Active Todos"
          value={String(stats.activeTodos)}
          growth=""
          color="orange"
          icon={CheckSquare}
        />
        <StatCard
          title="Completed Todos"
          value={String(stats.completedTodos)}
          growth=""
          color="green"
          icon={CheckSquare}
        />
        <StatCard
          title="Plan Revenue"
          value={stats.revenue}
          growth=""
          color="green"
          icon={IndianRupee}
        />
      </div>

      {/* Charts + Recent todos */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Chart */}
        <div className="dashboard-panel xl:col-span-1 min-h-85">
          <div className="flex items-center justify-between border-b border-purple-50 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-card-foreground">Department Overview</h3>
              <p className="text-xs text-muted">Weekly task distribution</p>
            </div>
            <BarChart3 size={18} className="text-purple-400" />
          </div>
          {loading ? (
            <div className="flex h-72 items-center justify-center px-5 py-6">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
            </div>
          ) : (
            <div className="space-y-3 px-5 py-6">
              {showSampleLabel && (
                <div className="rounded-2xl border border-purple-500/30 bg-purple-950/70 p-3 text-xs text-purple-200">
                  No department todos found this week. Showing placeholder activity.
                </div>
              )}
              <div className="flex h-72 items-end justify-between gap-3 overflow-x-auto">
                {chartPoints.map((point) => (
                  <div key={point.day} className="flex min-w-9 flex-col items-center gap-2">
                    <div
                      className="w-full rounded-t-xl bg-linear-to-t from-purple-600 to-purple-400 shadow-lg shadow-purple-500/20"
                      style={{ height: `${point.heightPercent}%` }}
                    />
                    <span className="text-[10px] text-muted">{point.day}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Recent todos - Department todos */}
        <div className="dashboard-panel xl:col-span-2">
          <div className="flex items-center justify-between border-b border-purple-50 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-card-foreground">Recent Todos</h3>
              <p className="text-xs text-muted">Latest tasks in your department</p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/auth/dashboard/todos")}
              className="flex items-center cursor-pointer gap-1 text-xs font-semibold text-purple-600 hover:text-purple-700"
            >
              View all
              <ArrowUpRight size={13} />
            </button>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex h-32 items-center justify-center">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
              </div>
            ) : !myDepartment ? (
              <div className="flex h-32 items-center justify-center text-sm text-gray-500">
                Department not found.
              </div>
            ) : todos.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-sm text-gray-500">
                No todos in your department yet.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-purple-500/10 text-left text-xs font-semibold uppercase tracking-wider text-muted">
                    <th className="px-5 py-3">Task</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="hidden px-5 py-3 md:table-cell">Due</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-50/60">
                  {todos
                    .filter((t) => isSameDepartment(t.department, myDepartment))
                    .slice(0, 5)
                    .map((todo) => {
                      const todoId = todo._id || todo.id || "";
                      return (
                        <tr key={todoId} className="group transition-colors hover:bg-purple-50/30">
                          <td className="px-5 py-3.5 font-medium text-card-foreground">
                            <div>
                              <div>{todo.title}</div>
                              {todo.description && (
                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-normal truncate max-w-xs">
                                  {todo.description}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                                todo.status === "Completed"
                                  ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                                  : "bg-amber-50 text-amber-700 ring-amber-600/20"
                              }`}
                            >
                              {todo.status || "Pending"}
                            </span>
                          </td>
                          <td className="hidden px-5 py-3.5 text-muted md:table-cell">
                            <span className="inline-flex items-center gap-1">
                              <Clock size={12} />
                              {todo.date ? new Date(todo.date).toLocaleDateString() : "-"}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 relative">
                            <button
                              type="button"
                              aria-label="More options"
                              onClick={() => setOpenMenuId(openMenuId === todoId ? null : todoId)}
                              className="rounded-lg p-1 cursor-pointer text-gray-500 opacity-70 transition-all hover:bg-purple-100 hover:text-purple-600 group-hover:opacity-100 dark:text-gray-300"
                            >
                              <MoreHorizontal size={16} />
                            </button>

                            {openMenuId === todoId && (
                              <div className="absolute right-0 top-full z-20 mt-2 w-32 overflow-hidden rounded-xl border border-purple-100 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    router.push("/auth/dashboard/todos");
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-purple-50 dark:text-slate-100 dark:hover:bg-slate-800"
                                >
                                  Update
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    router.push("/auth/dashboard/todos");
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-slate-800"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Activity feed */}
      <div className="dashboard-panel">
        <div className="border-b border-purple-50 px-5 py-4">
          <h3 className="text-sm font-semibold text-card-foreground">Department Activity</h3>
          <p className="text-xs text-muted">Recent updates from your department</p>
        </div>
        <ul className="divide-y divide-purple-50/60 sm:grid sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4">
          {activities.map((item) => (
            <li
              key={item.id}
              className="border-purple-50/60 px-5 py-4 transition-colors hover:bg-purple-50/30 sm:border-r sm:last:border-r-0"
            >
              <div className="flex items-start gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-purple-500" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-card-foreground">{item.action}</p>
                  <p className="truncate text-xs text-muted">{item.detail}</p>
                  <p className="mt-1 text-[11px] text-muted">{item.time}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
