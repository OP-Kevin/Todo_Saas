"use client";

import {
  CheckSquare,
  ArrowUpRight,
  Clock,
  MoreHorizontal,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { useState, useEffect } from "react";
import StatCard from "@/src/components/dashboard/StatCard";
import { roleLabels } from "@/src/constants/sidebarConfig";
import { useAuth } from "@/src/context/AuthContext";
import { useRouter } from "next/navigation";
import { api } from "@/src/lib/api-client";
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
  assignedTo?: string;
}

interface Activity {
  id: number;
  action: string;
  detail: string;
  time: string;
}

export default function UserDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{
    totalTodos: number;
    completed: number;
    pending: number;
    inProgress: number;
  }>({
    totalTodos: 0,
    completed: 0,
    pending: 0,
    inProgress: 0,
  });
  const [activities, setActivities] = useState<Activity[]>([]);

  // Fetch user's todos
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        // Request only todos belonging to this user (prefer user.id, fallback to email)
        const query = user?.id
          ? `?userId=${encodeURIComponent(user.id)}&limit=5`
          : `?userEmail=${encodeURIComponent(user?.email || "")}&limit=5`;
        const data = await api.get(`/all${query}`);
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

  // Calculate personal stats
  useEffect(() => {
    const completed = todos.filter((t) => t.status === "Completed").length;
    const pending = todos.filter((t) => t.status === "Pending").length;
    const inProgress = todos.filter((t) => t.status === "In Progress").length;

    setStats({
      totalTodos: todos.length,
      completed,
      pending,
      inProgress,
    });
  }, [todos]);

  // Build personal activity feed
  useEffect(() => {
    const fetchActivities = async () => {
      if (!user) return;
      try {
        interface ActivityItem {
          date: Date;
          action: string;
          detail: string;
        }
        const list: ActivityItem[] = [];

        todos.forEach((t: Todo) => {
          if (t.status === "Completed" && t.updatedAt) {
            list.push({
              date: new Date(t.updatedAt),
              action: "Todo completed",
              detail: t.title,
            });
          } else if (t.status === "In Progress" && t.updatedAt) {
            list.push({
              date: new Date(t.updatedAt),
              action: "Todo in progress",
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
            action: "Personal workspace",
            detail: "No recent activity",
            time: "Now",
          });
        }

        setActivities(topActivities);
      } catch (err) {
        console.error("Failed to build activities feed:", err);
      }
    };

    if (!loading && user) {
      fetchActivities();
    }
  }, [todos, loading, user]);

  const weeklyTodoPoints = buildWeeklyTodoCounts(todos);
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
            Here&apos;s an overview of your personal todos and activity.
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
      </div>

      {/* Stat cards - Personal stats */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Todos"
          value={String(stats.totalTodos)}
          growth=""
          color="purple"
          icon={CheckSquare}
        />
        <StatCard
          title="Completed"
          value={String(stats.completed)}
          growth=""
          color="green"
          icon={CheckSquare}
        />
        <StatCard
          title="Pending"
          value={String(stats.pending)}
          growth=""
          color="orange"
          icon={Clock}
        />
        <StatCard
          title="In Progress"
          value={String(stats.inProgress)}
          growth=""
          color="blue"
          icon={TrendingUp}
        />
      </div>

      {/* Charts + Recent todos */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Chart */}
        <div className="dashboard-panel xl:col-span-1 min-h-85">
          <div className="flex items-center justify-between border-b border-purple-50 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-card-foreground">Your Progress</h3>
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
                  No personal todos found this week. Showing placeholder activity.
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

        {/* Recent todos - My todos */}
        <div className="dashboard-panel xl:col-span-2">
          <div className="flex items-center justify-between border-b border-purple-50 px-5 py-4">
            <div>
              <h3 className="text-sm font-semibold text-card-foreground">My Todos</h3>
              <p className="text-xs text-muted">Your recent tasks</p>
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
            ) : todos.length === 0 ? (
              <div className="flex h-32 items-center justify-center text-sm text-gray-500">
                No todos yet. Create your first one!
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
                  {todos.slice(0, 5).map((todo) => {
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
                                : todo.status === "In Progress"
                                ? "bg-blue-50 text-blue-700 ring-blue-600/20"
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
          <h3 className="text-sm font-semibold text-card-foreground">Your Activity</h3>
          <p className="text-xs text-muted">Recent personal updates</p>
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
