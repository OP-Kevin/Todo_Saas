"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ListChecks, Lock, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthAlert } from "@/src/components/auth/AuthAlert";
import { FormField } from "@/src/components/auth/FormField";
import { PasswordField } from "@/src/components/auth/PasswordField";
import { SubmitButton } from "@/src/components/auth/SubmitButton";
import {
  loginSchema,
  type LoginFormValues,
} from "@/src/lib/validation/auth";
import { setToken, setAuthUserFromBackend } from "@/src/lib/auth-storage";
import { api, getApiErrorMessage } from "@/src/lib/api-client";

export default function LoginPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: { email: "", password: "" },
  });

  const password = watch("password");

  const onSubmit = async (values: LoginFormValues) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const normalizedEmail = values.email.trim().toLowerCase();
      const res = await api.post("/login", {
        email: normalizedEmail,
        password: values.password,
      });

      if (res && res.token && res.user) {
        setToken(res.token);
        setAuthUserFromBackend(res.user);
        setSuccessMessage("Login successful");
        setTimeout(() => {
          window.location.href = "/auth/dashboard";
        }, 800);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      const errMsg = getApiErrorMessage(error);
      setServerError(errMsg);

      if (errMsg.toLowerCase().includes("verify your email") || errMsg.toLowerCase().includes("verify email")) {
        const normalizedEmail = values.email.trim().toLowerCase();
        setTimeout(() => {
          router.push(`/auth/verify-otp?email=${encodeURIComponent(normalizedEmail)}`);
        }, 1500);
      }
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

            <h2 className="text-5xl font-bold leading-tight">Welcome Back</h2>
            <p className="mt-5 text-lg text-purple-100">
              Sign in to manage departments, users, roles and tasks.
            </p>

            <div className="mt-5 space-y-2 text-lg">
              <p>👤 User Access — manage personal todos and tasks</p>
              <p>🛡️ Admin Access — manage users, departments and todos</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center p-8 lg:p-14">
          <div className="w-full max-w-md">
            <div className="mb-8 flex justify-center lg:hidden">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600">
                <ListChecks className="text-white" size={28} />
              </div>
            </div>

            <h2 className="text-4xl font-bold text-black dark:text-white">Welcome Back</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Sign in to your account to continue.</p>

            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="mt-8 space-y-5"
            >
              {serverError && <AuthAlert type="error" message={serverError} />}
              {successMessage && (
                <AuthAlert type="success" message={successMessage} />
              )}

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

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label htmlFor="password" className="font-medium text-black dark:text-white">
                    Password
                  </label>
                  <Link
                    href="/auth/forget-password"
                    className="text-sm font-medium text-purple-600 hover:text-purple-700"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <PasswordField
                  id="password"
                  label=""
                  placeholder="Enter password"
                  autoComplete="current-password"
                  error={errors.password?.message}
                  value={password}
                  {...register("password")}
                />
              </div>

              <SubmitButton
                label="Sign In"
                loading={isSubmitting}
                disabled={isSubmitting}
              />
            </form>

            <p className="mt-6 text-center text-gray-500 dark:text-gray-400">
              Don&apos;t have an account?
              <Link
                href="/auth/register"
                className="ml-2 font-semibold text-purple-600 hover:text-purple-700"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
