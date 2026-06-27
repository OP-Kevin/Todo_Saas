"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, KeyRound, ListChecks, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { AuthAlert } from "@/src/components/auth/AuthAlert";
import { FormField } from "@/src/components/auth/FormField";
import { OtpInput } from "@/src/components/auth/OtpInput";
import { PasswordField } from "@/src/components/auth/PasswordField";
import { SubmitButton } from "@/src/components/auth/SubmitButton";
import {
  clearResetEmail,
  getResetEmail,
  setResetEmail,
} from "@/src/lib/auth-storage";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/src/lib/validation/auth";

const RESEND_COOLDOWN_SECONDS = 60;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  const emailFromQuery = searchParams.get("email") ?? "";
  const emailPrefilled = Boolean(emailFromQuery);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const email = watch("email");
  const newPassword = watch("newPassword");
  const confirmPassword = watch("confirmPassword");

  useEffect(() => {
    const normalized = (emailFromQuery || getResetEmail()).trim().toLowerCase();
    if (normalized) {
      setValue("email", normalized, { shouldValidate: true });
      setResetEmail(normalized);
    }
  }, [emailFromQuery, setValue]);

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    setServerError("");
    setSuccessMessage("");

    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setServerError(
        parsed.error.issues[0]?.message ?? "Enter a valid email first",
      );
      return;
    }

    setIsResending(true);
    try {
      const normalizedEmail = parsed.data.email.trim().toLowerCase();
      const res = await api.post("/forgot-password", { email: normalizedEmail });

      if (res && res.success) {
        setResetEmail(normalizedEmail);
        setValue("otp", "");
        setSuccessMessage("OTP resent to your email");
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const normalizedEmail = values.email.trim().toLowerCase();
      const res = await api.post("/reset-password", {
        email: normalizedEmail,
        otp: values.otp,
        newPassword: values.newPassword,
      });

      if (res && res.success) {
        clearResetEmail();
        setSuccessMessage("Password reset successful");
        setTimeout(() => {
          router.push("/auth/login");
        }, 1200);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#14002d] via-[#22004d] to-[#0f011f] p-6">
      <div className="auth-shell-card w-full max-w-6xl">
        <div className="flex items-center justify-between border-b px-6 py-5 sm:px-8">
          <Link
            href="/auth/login"
            className="flex items-center gap-2 text-gray-700 dark:text-gray-300 transition hover:text-purple-600"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600">
              <ListChecks size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">TO-DO List</h1>
              <p className="text-xs text-gray-600 dark:text-gray-400">Secure Password Recovery</p>
            </div>
          </div>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="grid text-gray-800 dark:text-gray-200 lg:grid-cols-2"
        >
          <div className="border-b p-8 lg:border-b-0 lg:border-r lg:p-12">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-purple-100">
                <KeyRound className="text-purple-600" size={32} />
              </div>
            </div>

            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Reset Your Password</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Enter your email and the OTP sent to your inbox.
            </p>

            {serverError && (
              <div className="mt-6">
                <AuthAlert type="error" message={serverError} />
              </div>
            )}
            {successMessage && (
              <div className="mt-6">
                <AuthAlert type="success" message={successMessage} />
              </div>
            )}

            <div className="mt-8">
              <FormField
                id="email"
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="john@example.com"
                icon={<Mail size={18} />}
                readOnly={emailPrefilled}
                hint={
                  emailPrefilled
                    ? "Email filled from forgot password step"
                    : undefined
                }
                className={emailPrefilled ? "cursor-not-allowed bg-gray-50" : ""}
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <label className="font-medium text-gray-800 dark:text-gray-200">6-Digit OTP</label>
                <span className="text-sm text-gray-500 dark:text-gray-400">Sent to your email</span>
              </div>

              <Controller
                name="otp"
                control={control}
                render={({ field }) => (
                  <OtpInput
                    value={field.value}
                    onChange={field.onChange}
                    error={errors.otp?.message}
                    disabled={isSubmitting}
                  />
                )}
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500 dark:text-gray-400">
                <span>Didn&apos;t receive OTP?</span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendCooldown > 0 || isResending || !email?.trim()}
                  className="font-semibold text-purple-600 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : isResending
                      ? "Sending..."
                      : "Resend OTP"}
                </button>
              </div>
            </div>
          </div>

          <div className="p-8 lg:p-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Create New Password</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Choose a strong password to secure your account.
            </p>

            <div className="mt-8 space-y-6">
              <PasswordField
                id="newPassword"
                label="New Password"
                placeholder="Enter new password"
                autoComplete="new-password"
                showStrength
                error={errors.newPassword?.message}
                value={newPassword}
                {...register("newPassword")}
              />

              <PasswordField
                id="confirmPassword"
                label="Confirm Password"
                placeholder="Confirm password"
                autoComplete="new-password"
                error={errors.confirmPassword?.message}
                value={confirmPassword}
                {...register("confirmPassword")}
              />
            </div>

            <div className="mt-8">
              <SubmitButton
                label="Reset Password"
                loading={isSubmitting}
                disabled={isSubmitting}
              />
            </div>

            <p className="mt-6 text-center text-gray-500 dark:text-gray-400">
              Remember your password?
              <Link
                href="/auth/login"
                className="ml-2 font-semibold text-purple-600 hover:text-purple-700"
              >
                Sign In
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#14002d] via-[#22004d] to-[#0f011f] p-6">
          <div className="rounded-3xl bg-white p-10 text-gray-600 dark:text-gray-400">Loading...</div>
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
