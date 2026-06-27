"use client";

import { useState } from "react";
import { api, getApiErrorMessage } from "@/src/lib/api-client";

type DeleteModalProps = {
  isOpen: boolean;
  onClose: () => void;
  todoId?: string;
  onSuccess?: () => void;
};

export default function DeleteModal({
  isOpen,
  onClose,
  todoId,
  onSuccess,
}: DeleteModalProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleDelete = async () => {
    if (!todoId) return;

    setSubmitting(true);
    setError("");

    try {
      await api.delete(`/delete-todo/${todoId}`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="dashboard-modal max-w-md w-full">
        <h2 className="text-xl font-bold text-black dark:text-white">
          Delete Todo
        </h2>

        <p className="mt-3 text-gray-600 dark:text-gray-400">
          Are you sure you want to delete this todo?
        </p>

        {error && (
          <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            disabled={submitting}
            className="app-input w-auto px-4 py-2 cursor-pointer"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={submitting}
            className="px-4 py-2 bg-red-600 text-white rounded-xl cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}