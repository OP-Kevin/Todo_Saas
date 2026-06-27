"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, CheckCircle, ListChecks, Mail, User, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthAlert } from "@/src/components/auth/AuthAlert";
import { FormField } from "@/src/components/auth/FormField";
import { PasswordField } from "@/src/components/auth/PasswordField";
import { SubmitButton } from "@/src/components/auth/SubmitButton";

import { setDevOtp, setPendingEmail } from "@/src/lib/auth-storage";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/src/lib/validation/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onBlur",
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");
  const confirmPassword = watch("confirmPassword");

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError("");

    try {
      const email = values.email.trim().toLowerCase();
      const res = await api.post("/register", {
        name: values.name,
        email: email,
        password: values.password,
      });

      if (res && res.success) {
        if (res.emailVerified) {
          router.push("/auth/login");
        } else {
          setPendingEmail(email);
          if (res.devOtp) {
            setDevOtp(res.devOtp);
          }
          const query = new URLSearchParams({ email });
          if (res.emailSent === false && !res.devOtp) {
            query.set("emailFailed", "1");
          }
          router.push(`/auth/verify-otp?${query.toString()}`);
        }
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      setServerError(getApiErrorMessage(error));
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#14002d] via-[#22004d] to-[#0f011f] p-6">
      <div className="auth-shell-card grid w-full max-w-7xl lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-purple-700 to-indigo-900 p-12 text-white lg:flex">
          <div>
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                <ListChecks size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold">TO-DO List</h1>
                <p className="text-purple-200">To-do List Management System</p>
              </div>
            </div>

            <h2 className="text-5xl font-bold leading-tight">
              Manage To-do Lists,
              <br />
              Tasks & Lists
            </h2>

            <p className="mt-6 text-lg text-purple-100">
              Securely manage tasks, lists and todos from one place.
            </p>

            <div className="mt-10 space-y-4">
              <div className="flex items-center gap-3">
                <CheckCircle size={20} />
                Secure Authentication with JWT
              </div>
              <div className="flex items-center gap-3">
                <Building2 size={20} />
                To-do List Management
              </div>
              <div className="flex items-center gap-3">
                <Users size={20} />
                Task Collaboration
              </div>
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

            <h2 className="text-4xl font-bold text-foreground">Create Account</h2>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              Join To-do List and start managing your tasks effortlessly.
            </p>

            <form
              noValidate
              onSubmit={handleSubmit(onSubmit)}
              className="mt-8 space-y-5"
            >
              {serverError && <AuthAlert type="error" message={serverError} />}

              <FormField
                id="name"
                label="Full Name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                icon={<User size={18} />}
                error={errors.name?.message}
                {...register("name")}
              />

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

              <PasswordField
                id="password"
                label="Password"
                placeholder="Enter password"
                autoComplete="new-password"
                showStrength
                error={errors.password?.message}
                value={password}
                {...register("password")}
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

              <SubmitButton
                label="Create Account"
                loading={isSubmitting}
                disabled={isSubmitting}
              />
            </form>

            <p className="mt-6 text-center text-gray-700 dark:text-gray-300">
              Already have an account?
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
