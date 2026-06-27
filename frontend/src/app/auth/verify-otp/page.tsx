"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ListChecks, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { AuthAlert } from "@/src/components/auth/AuthAlert";
import { FormField } from "@/src/components/auth/FormField";
import { OtpInput } from "@/src/components/auth/OtpInput";
import { SubmitButton } from "@/src/components/auth/SubmitButton";
import {
  clearDevOtp,
  clearPendingEmail,
  getDevOtp,
  getPendingEmail,
  setDevOtp,
  setPendingEmail,
} from "@/src/lib/auth-storage";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { isDisposableEmail, isYopmailEmail } from "@/src/lib/disposable-email";
import {
  verifyOtpSchema,
  type VerifyOtpFormValues,
} from "@/src/lib/validation/auth";

const RESEND_COOLDOWN_SECONDS = 60;

function applyOtpToForm(
  otp: string,
  setDevOtpState: (value: string) => void,
  setValue: (name: "otp", value: string) => void,
) {
  setDevOtp(otp);
  setDevOtpState(otp);
  setValue("otp", otp);
}

function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const autoResendDone = useRef(false);
  const [serverError, setServerError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [devOtp, setDevOtpState] = useState<string | null>(null);

  const queryEmail = searchParams.get("email") ?? "";
  const emailFailed = searchParams.get("emailFailed") === "1";
  const storedEmail = getPendingEmail();
  const initialEmail = queryEmail || storedEmail;

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    mode: "onBlur",
    defaultValues: { email: initialEmail ?? undefined, otp: "" },
  });

  const email = watch("email");
  const otpValue = watch("otp");
  const isYopmail = isYopmailEmail(email || initialEmail || "");
  const displayOtp = devOtp || (otpValue?.length === 6 ? otpValue : null);

  useEffect(() => {
    const storedOtp = getDevOtp();
    if (storedOtp) {
      setDevOtpState(storedOtp);
      setValue("otp", storedOtp);
    }
  }, [setValue]);

  useEffect(() => {
    if (initialEmail) {
      setValue("email", initialEmail);
      setPendingEmail(initialEmail);
    }
  }, [initialEmail, setValue]);

  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const requestOtp = async (targetEmail: string, isAuto = false) => {
    const normalizedEmail = targetEmail.trim().toLowerCase();
    const res = await api.post("/resend-otp", { email: normalizedEmail });

    if (res?.success) {
      setPendingEmail(normalizedEmail);
      if (res.devOtp) {
        applyOtpToForm(res.devOtp, setDevOtpState, setValue);
      }
      setSuccessMessage(
        isAuto
          ? "Yopmail supported: your verification code is ready below."
          : res.devOtp
            ? "New verification code generated below."
            : "OTP resent successfully. Check your inbox.",
      );
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      return;
    }

    throw new Error("Invalid response from server");
  };

  useEffect(() => {
    const targetEmail = (initialEmail || "").trim().toLowerCase();
    if (!targetEmail || !isDisposableEmail(targetEmail)) return;
    if (autoResendDone.current || getDevOtp()) return;

    autoResendDone.current = true;
    setIsResending(true);

    requestOtp(targetEmail, true).catch((error) => {
      setServerError(getApiErrorMessage(error));
    }).finally(() => {
      setIsResending(false);
    });
  }, [initialEmail]);

  const onSubmit = async (values: VerifyOtpFormValues) => {
    setServerError("");
    setSuccessMessage("");

    try {
      const normalizedEmail = values.email.trim().toLowerCase();
      const res = await api.post("/verify-otp", {
        email: normalizedEmail,
        otp: values.otp,
      });

      if (res && res.success) {
        clearPendingEmail();
        clearDevOtp();
        setSuccessMessage(
          res.alreadyVerified
            ? "Email already verified. Redirecting to login..."
            : "Email verified successfully",
        );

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

  const handleResend = async () => {
    if (resendCooldown > 0 || isResending) return;

    setServerError("");
    setSuccessMessage("");

    const parsed = verifyOtpSchema.pick({ email: true }).safeParse({ email });
    if (!parsed.success) {
      setServerError(parsed.error.issues[0]?.message ?? "Enter a valid email first");
      return;
    }

    setIsResending(true);

    try {
      await requestOtp(parsed.data.email);
    } catch (error) {
      setServerError(getApiErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#14002d] via-[#22004d] to-[#0f011f] p-6">
      <div className="auth-shell-card-sm w-full max-w-lg">
        <Link
          href="/auth/login"
          className="mb-6 flex items-center gap-2 text-gray-700 dark:text-gray-300 transition hover:text-purple-600"
        >
          <ArrowLeft size={16} />
          Back to Login
        </Link>

        <div className="mb-6 flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-600">
            <ListChecks className="text-white" size={28} />
          </div>
        </div>

        <h2 className="text-center text-3xl font-bold text-gray-900 dark:text-white">Verify Email</h2>
        <p className="mt-2 text-center text-gray-600 dark:text-gray-400">
          {isYopmail
            ? "Yopmail is supported. Use the verification code shown below."
            : "Enter the 6-digit OTP sent to your email address."}
        </p>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 space-y-6 text-gray-900 dark:text-white"
        >
          {serverError && <AuthAlert type="error" message={serverError} />}
          {emailFailed && !successMessage && !displayOtp && (
            <AuthAlert
              type="error"
              message="We could not send the verification email. Use Resend OTP below."
            />
          )}
          {successMessage && (
            <AuthAlert type="success" message={successMessage} />
          )}
          {displayOtp && (
            <div className="rounded-xl border-2 border-purple-500 bg-purple-50 p-4 text-center dark:bg-purple-950/40">
              <p className="text-sm font-medium text-purple-800 dark:text-purple-200">
                Your verification code
              </p>
              <p className="mt-2 text-3xl font-bold tracking-[0.4em] text-purple-700 dark:text-purple-100">
                {displayOtp}
              </p>
              <p className="mt-2 text-xs text-purple-600 dark:text-purple-300">
                {isYopmail
                  ? "Yopmail is allowed. Use this code and click Verify OTP."
                  : "Use this code if the email has not arrived yet."}
              </p>
            </div>
          )}
          {isYopmail && isResending && !displayOtp && (
            <AuthAlert type="success" message="Generating your Yopmail verification code..." />
          )}

          <FormField
            id="email"
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="john@example.com"
            icon={<Mail size={18} />}
            error={errors.email?.message}
            hint={
              isYopmail
                ? "Yopmail addresses are supported for testing"
                : "Use the same email you registered with"
            }
            {...register("email")}
          />

          <div>
            <label className="mb-3 block text-center font-medium text-gray-800 dark:text-gray-200">
              6-Digit OTP
            </label>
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
          </div>

          <SubmitButton
            label="Verify OTP"
            loading={isSubmitting}
            disabled={isSubmitting}
          />

          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            Didn&apos;t receive the code?
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0 || isResending || !email}
              className="ml-2 font-semibold text-purple-600 hover:text-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {resendCooldown > 0
                ? `Resend in ${resendCooldown}s`
                : isResending
                  ? "Sending..."
                  : "Resend OTP"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default function VerifyOtpPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#14002d] via-[#22004d] to-[#0f011f] p-6">
          <div className="auth-shell-card-sm p-10 text-gray-600 dark:text-gray-400">Loading...</div>
        </main>
      }
    >
      <VerifyOtpForm />
    </Suspense>
  );
}
