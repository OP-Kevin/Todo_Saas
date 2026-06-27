"use client";

import { useEffect, useState } from "react";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { getToken } from "@/src/lib/auth-storage";
import { useRouter } from "next/navigation";

function loadRazorpayScript() {
  return new Promise<void>((resolve, reject) => {
    if (typeof window === "undefined") {
      reject(new Error("Razorpay checkout requires a browser environment."));
      return;
    }

    if ((window as any).Razorpay) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay SDK."));
    document.body.appendChild(script);
  });
}

export default function PricingPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<any[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [submittingPlan, setSubmittingPlan] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await api.get("/plans/public");
        if (Array.isArray(res)) {
          setPlans(res);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPlans(false);
      }
    };

    fetchPlans();
  }, []);

  const handlePurchase = async (planId: string, planName: string) => {
    const token = getToken();
    if (!token) {
      router.push("/auth/login");
      return;
    }

    setSubmittingPlan(planId);
    setError("");
    setMessage("");

    try {
      await loadRazorpayScript();
      const res = await api.post("/payments/create-order", { planId });
      const orderId = res.orderId || res.order_id;
      const amount = Number(res.amount) || 0;
      const currency = res.currency || "INR";
      const key = res.key;

      if (!orderId || !key) {
        throw new Error("Unable to create payment order. Please try again.");
      }

      const options = {
        key,
        amount: Math.round(amount * 100),
        currency,
        order_id: orderId,
        name: "RoleBase Todo",
        description: `Purchase ${planName}`,
        handler: async (response: any) => {
          try {
            await api.post("/payments/verify", {
              planId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setMessage(`Payment completed for ${planName}. Thank you!`);
          } catch (verifyErr) {
            setError(getApiErrorMessage(verifyErr));
          }
        },
        theme: {
          color: "#5b21b6",
        },
      };

      const razorpay = new (window as any).Razorpay(options);
      razorpay.open();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmittingPlan(null);
    }
  };

  const plansToShow = plans.length > 0 ? plans : [
    {
      _id: "starter",
      name: "Starter",
      price: 9,
      duration: "1 month",
      features: ["10 Users", "50 Todos", "Basic Support"],
    },
    {
      _id: "pro",
      name: "Pro",
      price: 29,
      duration: "1 month",
      features: ["100 Users", "Unlimited Todos", "Analytics"],
    },
    {
      _id: "enterprise",
      name: "Enterprise",
      price: 99,
      duration: "1 month",
      features: ["Unlimited Users", "Dedicated Support", "Advanced Analytics"],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">

      <h1 className="text-5xl font-bold text-center">
        Pricing Plans
      </h1>

      <p className="text-center text-gray-500 mt-4">
        Choose the best plan for your business.
      </p>

      {error && (
        <div className="max-w-md mx-auto mt-6 rounded-xl bg-red-50 p-4 text-center text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {message && (
        <div className="max-w-md mx-auto mt-6 rounded-xl bg-green-50 p-4 text-center text-sm text-green-600 dark:bg-green-950/30 dark:text-green-400">
          {message}
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8 mt-16">

        {plansToShow.map((plan) => (
          <div
            key={plan._id ?? plan.name}
            className="
            rounded-3xl
            border
            p-8
            hover:shadow-2xl
            transition
            "
          >
            <h2 className="text-2xl font-bold">
              {plan.name}
            </h2>

            <p className="text-5xl font-bold mt-6">
              ₹{plan.price}
            </p>

            <p className="text-sm text-gray-500 mt-2">
              {plan.duration ?? "1 month"}
            </p>

            <ul className="mt-8 space-y-3">
              {((plan.features || []) as string[]).map((feature, index) => (
                <li key={`${plan._id ?? plan.name}-${index}`}>
                  ✓ {feature}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handlePurchase(String(plan._id ?? plan.name), plan.name)}
              disabled={submittingPlan !== null}
              className="
              mt-8
              w-full
              rounded-xl
              bg-purple-600
              py-3
              text-white
              cursor-pointer
              disabled:opacity-60
              "
            >
              {submittingPlan === String(plan._id ?? plan.name) ? "Processing..." : "Buy Now"}
            </button>

          </div>
        ))}

      </div>

    </div>
  );
}