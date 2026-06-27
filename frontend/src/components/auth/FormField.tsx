import type { InputHTMLAttributes, ReactNode } from "react";
import { appInput, appInputError } from "@/src/lib/dashboard-card";

type FormFieldProps = {
  id: string;
  label: string;
  error?: string;
  icon?: ReactNode;
  hint?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function FormField({
  id,
  label,
  error,
  icon,
  hint,
  className = "",
  ...inputProps
}: FormFieldProps) {
  const hasError = Boolean(error);

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium text-foreground">
        {label}
      </label>

      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted">
            {icon}
          </span>
        )}

        <input
          id={id}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`${appInput} ${icon ? "pl-12" : ""} ${hasError ? appInputError : ""} ${className}`}
          {...inputProps}
        />
      </div>

      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}

      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-red-500 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
