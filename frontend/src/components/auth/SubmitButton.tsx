import { Loader2 } from "lucide-react";

type SubmitButtonProps = {
  label: string;
  loading?: boolean;
  disabled?: boolean;
};

export function SubmitButton({ label, loading, disabled }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled || loading}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 font-semibold text-white transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
    >
      {loading && <Loader2 size={18} className="animate-spin" />}
      {loading ? "Please wait..." : label}
    </button>
  );
}
