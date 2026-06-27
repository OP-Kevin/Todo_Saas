import { AlertCircle, CheckCircle2 } from "lucide-react";

type AuthAlertProps = {
  type: "error" | "success";
  message: string;
};

export function AuthAlert({ type, message }: AuthAlertProps) {
  const isError = type === "error";

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-green-200 bg-green-50 text-green-800"
      }`}
    >
      {isError ? (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
      )}
      <p>{message}</p>
    </div>
  );
}
