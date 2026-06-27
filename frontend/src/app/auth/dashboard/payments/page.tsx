"use client";

import { useState, useEffect } from "react";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { useAuth } from "@/src/context/AuthContext";
import { Search, Eye, X } from "lucide-react";
import {
  dashboardCardInteractive,
  dashboardPanel,
  dashboardPanelPadded,
  dashboardSearch,
  dashboardSelect,
  dashboardTableHead,
  dashboardTableRow,
  dashboardTitle,
  dashboardSubtitle,
} from "@/src/lib/dashboard-theme";

export default function PaymentsPage() {
  const { user } = useAuth();
  const [selectedPayment, setSelectedPayment] = useState<null | {
    id: string;
    user: string;
    plan: string;
    amount: string;
    status: string;
    date: string;
  }>(null);

  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchPayments = async () => {
    try {
      setLoading(true);
      setError("");
      // choose endpoint based on role
      const path = user?.role?.toString().toLowerCase().includes("admin") && !user?.role?.toString().toLowerCase().includes("super")
        ? "/payments/my-department"
        : "/payments";

      const res = await api.get(path + `?page=1&limit=100`);
      const items = Array.isArray(res.items) ? res.items : res.items || [];
      const mapped = items.map((p: any) => ({
        id: p.transactionId || p._id,
        user: p.userName || (p.user && (p.user.name || p.user.email)) || "-",
        plan: p.planName || "-",
        amount: p.amount != null ? `$${p.amount}` : "-",
        status: p.status || "PENDING",
        date: p.paidAt ? new Date(p.paidAt).toLocaleDateString() : new Date(p.createdAt).toLocaleDateString(),
        raw: p,
      }));

      setPayments(mapped);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const totalRevenue = payments
    .filter((p) => (p.status || "").toString().toLowerCase() === "success")
    .reduce((sum, p) => sum + Number(p.amount.replace("$", "")), 0);
  const totalPayments = payments.length;
  const successfulPayments = payments.filter((p) => (p.status || "").toString().toLowerCase() === "success").length;
  const failedPayments = payments.filter((p) => (p.status || "").toString().toLowerCase() === "failed").length;

  const filteredPayments = payments.filter((payment) => {
    const matchesSearch =
      payment.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.plan.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesStatus =
      statusFilter === "all" || (payment.status || "").toString().toLowerCase() === statusFilter;
      
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className={dashboardTitle}>Payments</h1>
        <p className={dashboardSubtitle}>Manage all payment transactions</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className={dashboardCardInteractive}>
          <p className="text-muted">Total Revenue</p>
          <h2 className="mt-2 text-3xl font-bold text-card-foreground">
            {loading ? "..." : `$${totalRevenue.toLocaleString()}`}
          </h2>
        </div>
        <div className={dashboardCardInteractive}>
          <p className="text-muted">Total Payments</p>
          <h2 className="mt-2 text-3xl font-bold text-card-foreground">
            {loading ? "..." : totalPayments}
          </h2>
        </div>
        <div className={dashboardCardInteractive}>
          <p className="text-muted">Successful</p>
          <h2 className="mt-2 text-3xl font-bold text-green-600">
            {loading ? "..." : successfulPayments}
          </h2>
        </div>
        <div className={dashboardCardInteractive}>
          <p className="text-muted">Failed</p>
          <h2 className="mt-2 text-3xl font-bold text-red-600">
            {loading ? "..." : failedPayments}
          </h2>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className={dashboardPanelPadded}>
        <div className="flex flex-col gap-4 md:flex-row">
          <div className={`${dashboardSearch} flex-1 md:flex-2`}>
            <Search size={18} className="text-muted" />

            <input
              type="text"
              placeholder="Search payment..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="
    ml-3
    w-full
    text-base
    md:text-sm
    bg-transparent
    outline-none
  "

            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={`${dashboardSelect} w-full md:w-56`}
          >
            <option value="all">All Status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      <div className={dashboardPanel}>
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full ">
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
                <th className="p-4 text-left text-card-foreground">Transaction ID</th>
                <th className="p-4 text-left text-card-foreground">User</th>
                <th className="p-4 text-left text-card-foreground">Plan</th>
                <th className="p-4 text-left text-card-foreground">Amount</th>
                <th className="p-4 text-left text-card-foreground">Status</th>
                <th className="p-4 text-left text-card-foreground">Date</th>
                <th className="p-4 text-left text-card-foreground">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center">
                    <div className="flex justify-center">
                      <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
                    </div>
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-sm text-gray-500">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr key={payment.id} className={dashboardTableRow}>
                    <td className="p-4 text-card-foreground">{payment.id}</td>
                    <td className="p-4 text-card-foreground">{payment.user}</td>
                    <td className="p-4 text-card-foreground">{payment.plan}</td>
                    <td className="p-4 font-semibold text-card-foreground">{payment.amount}</td>
                    <td className="p-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          (payment.status || "").toString().toLowerCase() === "success"
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted">{payment.date}</td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(payment)}
                        className="rounded-lg p-2 cursor-pointer  text-accent hover:bg-accent-soft/50"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-card-foreground">
                Payment Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-md p-1 text-muted hover:bg-accent-soft/50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between gap-4">
                <span className="text-shadow-muted">Transaction ID</span>
                <span className="font-medium text-card-foreground">
                  {selectedPayment.id}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-shadow-muted">User</span>
                <span className="font-medium text-card-foreground">
                  {selectedPayment.user}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-shadow-muted">Plan</span>
                <span className="font-medium text-card-foreground">
                  {selectedPayment.plan}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-shadow-muted">Amount</span>
                <span className="font-semibold text-card-foreground">
                  {selectedPayment.amount}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-shadow-muted">Status</span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    selectedPayment.status === "Success"
                      ? "bg-green-100 text-green-600"
                      : "bg-yellow-100 text-yellow-600"
                  }`}
                >
                  {selectedPayment.status}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-shadow-muted">Date</span>
                <span className="font-medium text-card-foreground">
                  {selectedPayment.date}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-xl bg-purple-600 px-5 py-2 cursor-pointer  text-white hover:bg-purple-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
