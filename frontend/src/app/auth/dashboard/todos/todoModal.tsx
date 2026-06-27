"use client";

import { useState, useEffect } from "react";
import { dashboardInput, dashboardSelect } from "@/src/lib/dashboard-card";
import { api, getApiErrorMessage } from "@/src/lib/api-client";

interface Todo {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  status: string;
  date?: string | Date;
}

type TodoModalProps = {
  isOpen: boolean;
  onClose: () => void;
  isEdit?: boolean;
  todo?: Todo;
  onSuccess?: () => void;
};

export default function TodoModal({
  isOpen,
  onClose,
  isEdit = false,
  todo,
  onSuccess,
}: TodoModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("Pending");
  const [date, setDate] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [prevTodoId, setPrevTodoId] = useState<string | undefined>(todo?._id || todo?.id);

  if (isOpen !== prevIsOpen || (todo?._id || todo?.id) !== prevTodoId) {
    setPrevIsOpen(isOpen);
    setPrevTodoId(todo?._id || todo?.id);
    
    setError("");
    if (isOpen && isEdit && todo) {
      setTitle(todo.title || "");
      setDescription(todo.description || "");
      setStatus(todo.status || "Pending");
      if (todo.date) {
        const d = new Date(todo.date);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        setDate(`${yyyy}-${mm}-${dd}`);
      } else {
        setDate("");
      }
    } else if (isOpen) {
      setTitle("");
      setDescription("");
      setStatus("Pending");
      setDate("");
    }
  }

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        date: date ? new Date(date).toISOString() : undefined,
      };

      if (isEdit && todo) {
        await api.put(`/update-todo/${todo._id}`, payload);
      } else {
        await api.post("/create-todo", payload);
      }

      if (onSuccess) {
        onSuccess();
      }
      onClose();
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="dashboard-modal max-w-xl w-full">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-card-foreground">
            {isEdit ? "Update Todo" : "Create Todo"}
          </h2>

          <button type="button" onClick={onClose} className="text-muted">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </div>
          )}

          <div>
            <label className="mb-2 block text-card-foreground">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={dashboardInput}
              placeholder="Enter title"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-card-foreground">Description</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={dashboardInput}
              placeholder="Enter description..."
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-card-foreground">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={dashboardSelect}
              >
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-card-foreground">Due Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={dashboardInput}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="app-input w-auto px-5 py-2 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-accent px-5 py-2 text-white cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Saving..." : isEdit ? "Update Todo" : "Create Todo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
