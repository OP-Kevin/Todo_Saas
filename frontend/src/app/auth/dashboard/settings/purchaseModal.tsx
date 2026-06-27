"use client";

import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import {
  dashboardBtnPrimary,
  dashboardBtnSecondary,
  dashboardCardLg,
  dashboardModal,
} from "@/src/lib/dashboard-card";

export default function PurchaseModal({ onClose, onSuccess }: any) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingPlanId, setProcessingPlanId] = useState<string | null>(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  async function fetchPlans() {
    setLoading(true);
    try {
      const res = await api.get("/plans/public");
      const arr = Array.isArray(res) ? res : (res?.data ?? res?.plans ?? []);
      setPlans(arr);
    } catch (err) {
      console.error("Failed to load plans:", getApiErrorMessage(err));
      alert(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function loadRazorpayScript() {
    if ((window as any).Razorpay) return true;
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  async function purchase(plan: any) {
    try {
      setProcessingPlanId(plan._id);
      const orderRes = await api.post("/payments/create-order", { planId: plan._id });
      if (!orderRes || !orderRes.orderId) throw new Error("Failed to create order");

      const ok = await loadRazorpayScript();
      if (!ok) throw new Error("Failed to load Razorpay script");

      const options = {
        key: orderRes.key,
        order_id: orderRes.orderId,
        name: "TO-DO",
        description: plan.name,
        handler: async function (response: any) {
          try {
            await api.post("/payments/verify", {
              planId: plan._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            onSuccess?.();
          } catch (err) {
            console.error("Verification failed:", getApiErrorMessage(err));
            alert("Payment verification failed. See console for details.");
          }
        },
        modal: { ondismiss: () => setProcessingPlanId(null) },
        prefill: {},
      } as any;

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error("Purchase error:", getApiErrorMessage(err));
      alert(getApiErrorMessage(err));
    } finally {
      setProcessingPlanId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className={`${dashboardModal} relative z-10 mx-auto w-full max-w-4xl overflow-hidden shadow-2xl`}>
        <div className="flex flex-col gap-4 border-b border-gray-700 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">Purchase Subscription</h3>
            <p className="text-sm text-muted">Choose an active plan and complete payment without leaving this modal.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`${dashboardBtnSecondary} min-w-[120px] py-2`}
          >
            Close
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-5 pb-5 pt-6">
          {loading ? (
            <div className="rounded-3xl border border-dashed border-purple-500/50 bg-purple-950/10 p-8 text-center text-white">
              Loading plans...
            </div>
          ) : plans.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-purple-500/50 bg-purple-950/10 p-8 text-center text-white">
              No active plans are available right now.
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {plans.map((plan) => (
                <div key={plan._id} className={`${dashboardCardLg} flex min-h-[260px] flex-col justify-between gap-4 border-purple-700/40 bg-slate-950/80`}>
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h4 className="text-lg font-semibold text-white">{plan.name}</h4>
                        <p className="text-sm text-muted">{plan.duration || `${plan.durationDays || 30} days`}</p>
                      </div>
                      <span className="inline-flex items-center rounded-full bg-purple-600 px-4 py-1 text-sm font-semibold text-white">
                        ₹{plan.price}
                      </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-purple-700/30 bg-purple-950/40 p-4 text-sm text-white">
                        <p className="text-xs text-muted">Max Users</p>
                        <p className="mt-1 text-base font-semibold">{plan.maxUsers === -1 ? "Unlimited" : plan.maxUsers}</p>
                      </div>
                      <div className="rounded-2xl border border-purple-700/30 bg-purple-950/40 p-4 text-sm text-white">
                        <p className="text-xs text-muted">Duration</p>
                        <p className="mt-1 text-base font-semibold">{plan.duration || `${plan.durationDays || 30} days`}</p>
                      </div>
                    </div>

                    <div>
                      <p className="mb-3 text-sm font-semibold text-white">Features</p>
                      <ul className="space-y-2 text-sm text-muted">
                        {(plan.features || []).map((feature: string, idx: number) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1 h-2 w-2 rounded-full bg-purple-500"></span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => purchase(plan)}
                      disabled={!!processingPlanId}
                      className={`${dashboardBtnPrimary} min-w-[100px] py-3 ${processingPlanId === plan._id ? "opacity-70 cursor-not-allowed" : ""}`}
                    >
                      {processingPlanId === plan._id ? "Processing..." : "Purchase"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
