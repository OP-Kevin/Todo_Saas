"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, CheckCircle, Clock, ListChecks, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { FormField } from "@/src/components/auth/FormField";
import { SubmitButton } from "@/src/components/auth/SubmitButton";
import { AuthAlert } from "@/src/components/auth/AuthAlert";
import { setResetEmail } from "@/src/lib/auth-storage";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/src/lib/validation/auth";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onBlur",
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const email = values.email.trim().toLowerCase();
      const res = await api.post("/forgot-password", { email });

      if (res && res.success) {
        setResetEmail(email);
        setSuccessMessage("OTP sent successfully. Redirecting...");
        setTimeout(() => {
          router.push(`/auth/reset-password?email=${encodeURIComponent(email)}`);
        }, 1500);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#14002d] via-[#22004d] to-[#0f011f] p-6">
      <div className="auth-shell-card grid w-full max-w-7xl lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-purple-700 to-indigo-900 p-12 text-white lg:flex">
          <div>
            <div className="mb-10 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                <ListChecks size={28} />
              </div>
              <h1 className="text-3xl font-bold">TO-DO List</h1>
            </div>

            <h2 className="text-5xl font-bold leading-tight">
              Reset Your
              <br />
              Password
            </h2>

            <p className="mt-6 text-lg text-purple-100">
              Recover access to your account securely using email verification.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-center gap-3">
                <CheckCircle size={20} />
                Enter Registered Email
              </div>
              <div className="flex items-center gap-3">
                <Mail size={20} />
                Receive 6-Digit OTP
              </div>
              <div className="flex items-center gap-3">
                <Lock size={20} />
                Create New Password
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white/10 p-5 backdrop-blur">
            <h3 className="text-3xl font-bold">30s</h3>
            <p className="text-purple-200">Typical OTP Delivery</p>
          </div>
        </div>

        <div className="flex items-center justify-center p-8 lg:p-14">
          <div className="w-full max-w-md">
            <Link
              href="/auth/login"
              className="mb-8 flex items-center gap-2 text-gray-700 dark:text-gray-300 transition hover:text-purple-600"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-purple-100">
                <Lock className="text-purple-600" size={32} />
              </div>
            </div>

            <h2 className="text-center text-4xl font-bold text-gray-900 dark:text-white">
              Reset Password
            </h2>
            <p className="mt-3 text-center text-gray-600 dark:text-gray-400">
              Enter your registered email. We&apos;ll send a secure OTP for verification.
            </p>

            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="mt-8 space-y-5 text-gray-900 dark:text-white"
            >
              {serverError && <AuthAlert type="error" message={serverError} />}
              {successMessage && <AuthAlert type="success" message={successMessage} />}

              <FormField
                id="email"
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="john@example.com"
                icon={<Mail size={18} />}
                error={errors.email?.message}
                {...register("email")}
              />

              <div className="rounded-xl border border-purple-100 bg-purple-50 p-4">
                <div className="flex items-start gap-3">
                  <Clock size={18} className="mt-1 shrink-0 text-purple-600" />
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <p className="font-medium text-purple-700">OTP Information</p>
                    <p className="mt-1">
                      A 6-digit OTP will be sent to your registered email address.
                    </p>
                    <p>OTP expires in 10 minutes.</p>
                  </div>
                </div>
              </div>

              <SubmitButton label="Continue" loading={isSubmitting} />
            </form>

            <p className="mt-8 text-center text-gray-600 dark:text-gray-400">
              Remember your password?
              <Link
                href="/auth/login"
                className="ml-2 font-semibold text-purple-600 hover:text-purple-700"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
