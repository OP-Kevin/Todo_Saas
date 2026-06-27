"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";
import { getPasswordChecks } from "@/src/lib/validation/auth";
import { appInput, appInputError } from "@/src/lib/dashboard-card";

type PasswordFieldProps = {
  id: string;
  label: string;
  error?: string;
  value?: string;
  placeholder?: string;
  showStrength?: boolean;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "id">;

export function PasswordField({
  id,
  label,
  error,
  value = "",
  placeholder = "Enter password",
  showStrength = false,
  ...inputProps
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const checks = getPasswordChecks(value);
  const hasError = Boolean(error);

  return (
    <div>
      {label ? (
        <label htmlFor={id} className="mb-2 block font-medium text-foreground">
          {label}
        </label>
      ) : null}

      <div className="relative">
        <Lock
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />

        <input
          id={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          aria-invalid={hasError}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${appInput} pl-12 pr-12 ${hasError ? appInputError : ""}`}
          {...inputProps}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-accent"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      )}

      {showStrength && value.length > 0 && (
        <ul className="mt-3 space-y-1.5 rounded-xl border border-purple-500/20 bg-accent-soft/30 p-3 text-sm">
          {checks.map((check) => (
            <li
              key={check.label}
              className={check.met ? "text-green-600 dark:text-green-400" : "text-muted"}
            >
              {check.met ? "✓" : "○"} {check.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
