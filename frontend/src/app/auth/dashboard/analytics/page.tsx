"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { useEffect, useState } from "react";
import { dashboardCard } from "@/src/lib/dashboard-card";
import { api, getApiErrorMessage } from "@/src/lib/api-client";

interface SummaryStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalDepartments: number;
  activePlansCount: number;
  estimatedRevenue: number;
  totalTodos: number;
}

interface GrowthPoint {
  month: string;
  revenue?: number;
  users?: number;
}

interface ActivityItem {
  label: string;
  time: string;
}

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [revenueData, setRevenueData] = useState<GrowthPoint[]>([]);
  const [usersData, setUsersData] = useState<GrowthPoint[]>([]);
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get<{
          success: boolean;
          summary: SummaryStats;
          revenueGrowth: GrowthPoint[];
          usersGrowth: GrowthPoint[];
          recentActivity: ActivityItem[];
        }>("/analytics/summary");

        setStats(response.summary);
        setRevenueData(response.revenueGrowth ?? []);
        setUsersData(response.usersGrowth ?? []);
        setRecentActivity(response.recentActivity ?? []);
      } catch (fetchError) {
        setError(getApiErrorMessage(fetchError));
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const formatCurrency = (value: number) => {
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return `${value}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-black dark:text-white">Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400">Monitor platform performance and growth</p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">Total Users</p>
          <h2 className="text-4xl font-bold text-black dark:text-white mt-2">
            {loading ? "..." : stats?.totalUsers ?? 0}
          </h2>
        </div>

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">Revenue</p>
          <h2 className="text-4xl font-bold text-green-600 mt-2">
            {loading ? "..." : stats ? formatCurrency(stats.estimatedRevenue) : "0"}
          </h2>
        </div>

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">Active Plans</p>
          <h2 className="text-4xl font-bold text-purple-600 mt-2">
            {loading ? "..." : stats?.activePlansCount ?? 0}
          </h2>
        </div>

        <div className={dashboardCard}>
          <p className="text-gray-500 dark:text-gray-400">Todos</p>
          <h2 className="text-4xl font-bold text-orange-600 mt-2">
            {loading ? "..." : stats?.totalTodos ?? 0}
          </h2>
        </div>
      </div>

      <div className={dashboardCard}>
        <h2 className="text-xl font-bold text-black dark:text-white mb-4">Revenue Growth</h2>
        {loading ? (
          <div className="flex h-72 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#7C3AED" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className={dashboardCard}>
        <h2 className="text-xl font-bold text-black dark:text-white mb-4">Users Growth</h2>
        {loading ? (
          <div className="flex h-72 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={usersData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <Tooltip />
              <Bar dataKey="users" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className={dashboardCard}>
        <h2 className="text-xl font-bold text-black dark:text-white mb-4">Recent Activity</h2>
        <div className="space-y-4">
          {loading ? (
            Array.from({ length: 3 }, (_, idx) => (
              <div key={idx} className="h-8 w-full rounded-xl bg-slate-200/60 dark:bg-slate-700/50 animate-pulse" />
            ))
          ) : recentActivity.length > 0 ? (
            recentActivity.map((item, index) => (
              <div key={index} className="flex justify-between border-b border-purple-500/10 pb-3">
                <span className="text-black dark:text-white">{item.label}</span>
                <span className="text-gray-500 dark:text-gray-400">{item.time}</span>
              </div>
            ))
          ) : (
            <div className="text-gray-500 dark:text-gray-400">No recent activity available.</div>
          )}
        </div>
      </div>
    </div>
  );
}