"use client";

import { PencilLine, Plus, Search, Trash } from "lucide-react";
import { useState, useEffect } from "react";
import TodoModal from "./todoModal";
import DeleteModal from "./deleteModal";
import { api, getApiErrorMessage } from "@/src/lib/api-client";
import { useAuth } from "@/src/context/AuthContext";
import { DepartmentRef, filterByDepartment, isSameDepartment } from "@/src/lib/department-utils";
import {
  dashboardActionBtn,
  dashboardActionBtnDanger,
  dashboardActionBtnSuccess,
  dashboardBtnPrimary,
  dashboardPanel,
  dashboardPanelPadded,
  dashboardSearch,
  dashboardSearchWrap,
  dashboardSelect,
  dashboardSubtitle,
  dashboardTableHead,
  dashboardTableRow,
  dashboardTitle,
} from "@/src/lib/dashboard-theme";

interface Todo {
  _id?: string;
  id?: string;
  title: string;
  description?: string;
  status: string;
  date?: string | Date;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  user?: { _id?: string; email?: string; name?: string };
  department?: DepartmentRef;
}

export default function TodosPage() {
  const { user } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedTodo, setSelectedTodo] = useState<any>(null);

  const [todos, setTodos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchTodos = async () => {
    try {
      setLoading(true);
      setError("");
      let data: any;
      if (searchQuery.trim()) {
        const res = await api.get(`/search?keyword=${encodeURIComponent(searchQuery)}`);
        data = res.todos || [];
      } else {
        data = await api.get(`/all`);
      }

      let todosData = Array.isArray(data) ? data : [];
      if (user?.role === "admin") {
        todosData = filterByDepartment(todosData, user.department);
      }
      if (user?.role === "user") {
        todosData = todosData.filter((todo: any) => {
          if (!todo) return false;
          const todoUserId = todo.user?._id ?? todo.user?.id;
          return todoUserId === user.id || todo.user?.email === user.email;
        });
      }

      setTodos(todosData);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log("TodosPage useEffect user:", user, "searchQuery:", searchQuery);
    const timer = setTimeout(() => {
      fetchTodos();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, user]);

  const handleEditOpen = (todo: any) => {
    setSelectedTodo(todo);
    setIsEditOpen(true);
  };

  const handleDeleteOpen = (todo: any) => {
    setSelectedTodo(todo);
    setIsDeleteOpen(true);
  };

  const filteredTodos = todos.filter((todo) => {
    if (statusFilter === "all") return true;
    const todoStatus = (todo?.status || "pending").toString().toLowerCase();
    return todoStatus === statusFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className={dashboardTitle}>Todo Management</h1>
          <p className={dashboardSubtitle}>Manage all tasks and activities</p>
        </div>
        <button type="button" onClick={() => setIsCreateOpen(true)} className={dashboardBtnPrimary}>
          Add Todo
        </button>
      </div>

      <div className={dashboardPanelPadded}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className={`${dashboardSearchWrap} min-w-0 flex-1`}>
            <div className={dashboardSearch}>
              <Search size={18} className="shrink-0 text-gray-500 dark:text-gray-400" />
              <input
                type="text"
                placeholder="Search Todo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          <select
            className={`${dashboardSelect} w-full lg:w-56`}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className={dashboardPanel}>
        <div className="max-h-[500px] overflow-y-auto">
          {loading ? (
            <div className="flex h-32 items-center justify-center">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-purple-600 border-t-transparent" />
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-gray-500">
              No todos found.
            </div>
          ) : (
            <table className="w-full">
              <thead
                className={`
                  ${dashboardTableHead}
                  sticky
                  top-0
                  z-10
                  bg-purple-100/80
                  dark:bg-slate-900/90
                  backdrop-blur-md
                `}
              >
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Due Date</th>
                  <th className="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTodos.map((todo) => (
                  <tr key={todo._id} className={dashboardTableRow}>
                    <td>
                      <div>
                        <div className="font-medium">{todo.title}</div>
                        {todo.description && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {todo.description}
                          </div>
                        )}
                        {todo.user && (
                          <div className="text-[10px] text-purple-600 dark:text-purple-400 mt-0.5">
                            By: {todo.user.name || todo.user.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          (todo?.status || "").toString().toLowerCase() === "completed"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300"
                        }`}
                      >
                        {todo.status || "Pending"}
                      </span>
                    </td>
                    <td>
                      {todo.date ? new Date(todo.date).toLocaleDateString() : "-"}
                    </td>
                    <td>
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditOpen(todo)}
                          className={`${dashboardActionBtn} ${dashboardActionBtnSuccess}`}
                        >
                          <PencilLine size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteOpen(todo)}
                          className={`${dashboardActionBtn} ${dashboardActionBtnDanger}`}
                        >
                          <Trash size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <TodoModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={fetchTodos}
      />
      <TodoModal
        isOpen={isEditOpen}
        isEdit
        todo={selectedTodo}
        onClose={() => {
          setIsEditOpen(false);
          setSelectedTodo(null);
        }}
        onSuccess={fetchTodos}
      />
      <DeleteModal
        isOpen={isDeleteOpen}
        todoId={selectedTodo?._id}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedTodo(null);
        }}
        onSuccess={fetchTodos}
      />
    </div>
  );
}
