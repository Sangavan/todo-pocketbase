
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import pb from "@/lib/pocketbase";

type Todo = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
};

type FilterType = "all" | "pending" | "completed";

export default function Home() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [filter, setFilter] = useState<FilterType>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  // STATISTICS
  const totalTodos = todos.length;
  const completedTodos = todos.filter((todo) => todo.completed).length;
  const pendingTodos = totalTodos - completedTodos;

  const progress =
    totalTodos === 0
      ? 0
      : Math.round((completedTodos / totalTodos) * 100);

  // SEARCH AND FILTER
  const filteredTodos = todos.filter((todo) => {
    const matchesFilter =
      filter === "all" ||
      (filter === "completed" && todo.completed) ||
      (filter === "pending" && !todo.completed);

    const term = searchTerm.toLowerCase();

    const matchesSearch =
      todo.title.toLowerCase().includes(term) ||
      (todo.description || "").toLowerCase().includes(term);

    return matchesFilter && matchesSearch;
  });

  // READ
  async function fetchTodos() {
    try {
      const records = await pb.collection("todos").getFullList<Todo>({
        sort: "-created",
      });

      setTodos(records);
    } catch (error) {
      console.error("Error fetching Todos:", error);
      setMessage("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTodos();
  }, []);

  // CREATE
  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!title.trim()) return;

    setSubmitting(true);
    setMessage("");

    try {
      await pb.collection("todos").create({
        title: title.trim(),
        description: description.trim(),
        completed: false,
      });

      setTitle("");
      setDescription("");
      setShowCreateModal(false);
      setMessage("Task added successfully!");

      await fetchTodos();
    } catch (error) {
      console.error("Error creating Todo:", error);
      setMessage("Failed to add task.");
    } finally {
      setSubmitting(false);
    }
  }

  // START EDITING
  function handleEdit(todo: Todo) {
    setEditingId(todo.id);
    setEditTitle(todo.title);
    setEditDescription(todo.description);
    setMessage("");
  }

  // UPDATE
  async function handleUpdate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!editingId || !editTitle.trim()) return;

    try {
      await pb.collection("todos").update(editingId, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });

      setEditingId(null);
      setMessage("Task updated successfully!");

      await fetchTodos();
    } catch (error) {
      console.error("Error updating Todo:", error);
      setMessage("Failed to update task.");
    }
  }

  // DELETE
  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      await pb.collection("todos").delete(id);

      if (editingId === id) {
        setEditingId(null);
      }

      setMessage("Task deleted successfully!");

      await fetchTodos();
    } catch (error) {
      console.error("Error deleting Todo:", error);
      setMessage("Failed to delete task.");
    }
  }

  // TOGGLE COMPLETION
  async function handleToggleComplete(todo: Todo) {
    try {
      await pb.collection("todos").update(todo.id, {
        completed: !todo.completed,
      });

      setMessage(
        todo.completed
          ? "Task marked as pending."
          : "Task completed successfully!"
      );

      await fetchTodos();
    } catch (error) {
      console.error("Error updating status:", error);
      setMessage("Failed to update task status.");
    }
  }

  // CLOSE MODAL
  function closeCreateModal() {
    if (submitting) return;

    setShowCreateModal(false);
    setTitle("");
    setDescription("");
  }

  return (
    <main className="min-h-screen bg-[#f5f6fc] text-slate-800">

      <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-6">

        {/* HEADER */}
        <header className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-lg font-black text-white shadow-md">
              T
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                TaskFlow
              </h1>
              <p className="text-xs text-slate-500">
                Productivity workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                My Workspace
              </p>
              <p className="text-xs text-slate-500">
                Personal task manager
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white shadow">
              T
            </div>
          </div>
        </header>

        {/* HERO BANNER */}
        <section className="relative mb-5 overflow-hidden rounded-2xl bg-gradient-to-r from-[#5145cd] via-[#6554df] to-[#8872ef] px-6 py-6 text-white shadow-lg shadow-indigo-100 sm:px-8 sm:py-7">

          <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full border-[25px] border-white/10" />

          <div className="relative z-10 max-w-xl">
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold tracking-wider">
              YOUR PRODUCTIVITY SPACE
            </span>

            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Make today count.
            </h2>

            <p className="mt-2 text-sm leading-5 text-indigo-100">
              Organize your work, focus on what matters and turn your plans
              into achievements.
            </p>

            <div className="mt-4 flex items-center justify-between gap-3 text-xs font-medium text-white/90">
              <span>
                {completedTodos} of {totalTodos} tasks completed
              </span>
              <span>{progress}%</span>
            </div>

            <div className="mt-2 h-2 max-w-sm overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-white transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

          <div className="rounded-xl border border-indigo-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Total Tasks
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-lg text-indigo-600">
                ☷
              </span>
            </div>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {totalTodos}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              All your activities
            </p>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Completed
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-lg text-emerald-600">
                ✓
              </span>
            </div>
            <h3 className="mt-2 text-2xl font-bold text-emerald-600">
              {completedTodos}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Successfully finished
            </p>
          </div>

          <div className="rounded-xl border border-amber-100 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Pending
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-lg text-amber-600">
                ◷
              </span>
            </div>
            <h3 className="mt-2 text-2xl font-bold text-amber-600">
              {pendingTodos}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Still in progress
            </p>
          </div>
        </section>

        {/* CREATE TASK SECTION */}
        <section className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-xl font-bold text-violet-600">
              +
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">
                Create a new task
              </h3>
              <p className="text-xs text-slate-500">
                What would you like to accomplish?
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-100 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            + Create Task
          </button>
        </section>

        {/* MESSAGE */}
        {message && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-700">
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
              className="cursor-pointer px-2 text-lg hover:text-indigo-900"
            >
              ×
            </button>
          </div>
        )}

        {/* TASK LIST */}
        <section>

          <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                My Tasks
              </h3>
              <p className="text-xs text-slate-500">
                Manage and track your activities.
              </p>
            </div>

            <span className="text-xs text-slate-400">
              Showing {filteredTodos.length} of {totalTodos}
            </span>
          </div>

          {/* SEARCH */}
          <div className="mb-3">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="⌕  Search your tasks..."
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-50"
            />
          </div>

          {/* FILTERS */}
          <div className="mb-4 flex flex-wrap gap-2">
            {([
              ["all", "All Tasks", totalTodos],
              ["pending", "Pending", pendingTodos],
              ["completed", "Completed", completedTodos],
            ] as const).map(([value, label, count]) => (
              <button
                key={value}
                type="button"
                onClick={() => setFilter(value)}
                className={`cursor-pointer rounded-lg px-4 py-2 text-xs font-semibold transition ${
                  filter === value
                    ? "bg-[#252344] text-white shadow-md"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {label}
                <span className="ml-1.5 opacity-70">{count}</span>
              </button>
            ))}
          </div>

          {/* TASK RESULTS */}
          {loading ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Loading your tasks...
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
              <div className="mb-3 text-4xl">📝</div>
              <h4 className="text-base font-bold text-slate-800">
                {todos.length === 0
                  ? "Your task list is empty"
                  : "No matching tasks"}
              </h4>
              <p className="mt-1 text-sm text-slate-500">
                {todos.length === 0
                  ? "Create your first task and start being productive."
                  : "Try a different search or filter."}
              </p>

              {todos.length === 0 && (
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="mt-4 cursor-pointer rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  + Create Your First Task
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-3">
              {filteredTodos.map((todo) => (
                <article
                  key={todo.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-violet-200 hover:shadow-md"
                >
                  {editingId === todo.id ? (
                    /* EDIT FORM */
                    <form onSubmit={handleUpdate} className="space-y-3">
                      <h4 className="text-sm font-bold text-slate-900">
                        Edit task
                      </h4>

                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        required
                        className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
                      />

                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        rows={2}
                        className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-violet-500"
                      />

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          className="cursor-pointer rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
                        >
                          Save Changes
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      {/* TASK DETAILS */}
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ${
                            todo.completed
                              ? "bg-emerald-50 text-emerald-600"
                              : "bg-violet-50 text-violet-600"
                          }`}
                        >
                          {todo.completed ? "✓" : "☷"}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-2">
                            <h4
                              className={`break-words text-sm font-bold ${
                                todo.completed
                                  ? "text-slate-400 line-through"
                                  : "text-slate-900"
                              }`}
                            >
                              {todo.title}
                            </h4>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                todo.completed
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-700"
                              }`}
                            >
                              {todo.completed ? "Completed" : "Pending"}
                            </span>
                          </div>

                          <p className="break-words text-xs leading-5 text-slate-500">
                            {todo.description || "No description provided."}
                          </p>
                        </div>
                      </div>

                      {/* TASK ACTIONS */}
                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">

                        {/* COMPLETE BUTTON */}
                        <button
                          type="button"
                          onClick={() => handleToggleComplete(todo)}
                          aria-label={
                            todo.completed
                              ? "Mark task as pending"
                              : "Mark task as completed"
                          }
                          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-bold shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                            todo.completed
                              ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                              : "border-emerald-500 bg-emerald-500 text-white hover:bg-emerald-600"
                          }`}
                        >
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                            {todo.completed ? "↶" : "✓"}
                          </span>

                          {todo.completed
                            ? "Mark as Pending"
                            : "Complete Task"}
                        </button>

                        {/* EDIT */}
                        <button
                          type="button"
                          onClick={() => handleEdit(todo)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                        >
                          ✎ Edit
                        </button>

                        {/* DELETE */}
                        <button
                          type="button"
                          onClick={() => handleDelete(todo.id)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                        >
                          🗑 Delete
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {/* FOOTER */}
        <footer className="mt-6 border-t border-slate-200 py-4 text-center text-xs text-slate-400">
          TaskFlow · Built with Next.js and PocketBase
        </footer>
      </div>

      {/* CREATE TASK MODAL */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={closeCreateModal}
        >
          <div
            className="relative my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/60 bg-white p-5 shadow-2xl animate-[modalIn_0.25s_ease-out] sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            {/* TOP LINE */}
            <div className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-600" />

            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={closeCreateModal}
              disabled={submitting}
              aria-label="Close popup"
              className="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-xl font-semibold text-slate-500 transition hover:bg-violet-100 hover:text-violet-700 disabled:opacity-50"
            >
              ×
            </button>

            {/* MODAL HEADER */}
            <div className="mb-5 pr-10">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-indigo-100 text-2xl font-bold text-violet-600">
                +
              </div>

              <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
                Create a New Task
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Add a new task to your workspace.
              </p>
            </div>

            {/* CREATE FORM */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="task-title"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Task Title <span className="text-rose-500">*</span>
                </label>

                <input
                  id="task-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter your task title..."
                  required
                  autoFocus
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
              </div>

              <div>
                <label
                  htmlFor="task-description"
                  className="mb-2 block text-sm font-bold text-slate-700"
                >
                  Description
                </label>

                <textarea
                  id="task-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a description for your task..."
                  rows={3}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                />
              </div>

              {/* MODAL ACTIONS */}
              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  disabled={submitting}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Creating..." : "+ Add Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ANIMATION */}
      <style jsx global>{`
        @keyframes modalIn {
          from {
            opacity: 0;
            transform: translateY(15px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

    </main>
  );
}
