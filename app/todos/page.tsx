"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { DateRange } from "react-date-range";
import { Edit2, Trash2, Search, Calendar } from "lucide-react";

interface Todo {
  _id: string;
  text: string;
  completed?: boolean;
  createdAt: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
}

interface User {
  name: string;
  email: string;
}

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [searchText, setSearchText] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [showCalendar, setShowCalendar] = useState(false);
  const [dateRange, setDateRange] = useState([
    { startDate: new Date(), endDate: new Date(), key: "selection" },
  ]);
  const [sortOrder, setSortOrder] = useState<"" | "az" | "za">("");
  const router = useRouter();

  async function loadUser() {
    try {
      const res = await fetch("/api/profile");
      const data = await res.json();
      if (data.success) setUser(data.user);
    } catch (err) {
      console.error("Failed to load user");
    }
  }

  async function loadTodos() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchText) params.append("search", searchText);
      if (sortOrder) params.append("sort", sortOrder);
      if (selectedDate) {
        params.append("startDate", dateRange[0].startDate.toISOString());
        params.append("endDate", dateRange[0].endDate.toISOString());
      }
      const res = await fetch(`/api/todos?${params.toString()}`);
      const data = await res.json();
      setTodos(data.todos || []);
    } catch (err) {
      console.error("Failed to load todos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUser();
    loadTodos();
  }, []);

  useEffect(() => {
    loadTodos();
  }, [searchText, sortOrder, selectedDate]);

  async function addTodo(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;

    await fetch("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text.trim() }),
    });

    setText("");
    loadTodos();
  }

  async function deleteTodo(id: string) {
    await fetch(`/api/todos?id=${id}`, { method: "DELETE" });
    loadTodos();
  }

  async function toggleTodo(todo: Todo) {
    const wasIncomplete = !todo.completed;
    await fetch(`/api/todos?id=${todo._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !todo.completed }),
    });

    loadTodos();

    if (wasIncomplete && todos.filter((t) => !t.completed).length === 1) {
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ["#6366f1", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b"],
      });
    }
  }

  async function saveEdit(todoId: string) {
    if (!editText.trim()) return;

    await fetch(`/api/todos?id=${todoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: editText.trim() }),
    });

    setEditingId(null);
    setEditText("");
    loadTodos();
  }

  const activeTodos = todos.filter((t) => !t.completed).length;

  return (
    <>
      {/* Background */}
      <div className="fixed inset-0 -z-10">
  {/* Fullscreen Background Image with blur */}
  <div
    className="absolute inset-0 bg-cover bg-center bg-no-repeat filter blur-lg"
    style={{
      backgroundImage:
        "url('https://images.unsplash.com/photo-1538370965047-78c8f3e0c14e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80')",
    }}
  />

  {/* Dark Overlay */}
  <div className="absolute inset-0 bg-black/50" />

  {/* Optional: Animated Orbs */}
  <div className="absolute inset-0 pointer-events-none">
    <div className="absolute top-10 left-10 w-72 h-72 bg-purple-600 rounded-full mix-blend-screen filter blur-3xl opacity-60 animate-blob" />
    <div className="absolute top-32 right-10 w-64 h-64 bg-pink-600 rounded-full mix-blend-screen filter blur-3xl opacity-60 animation-delay-2000 animate-blob" />
    <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-indigo-600 rounded-full mix-blend-screen filter blur-3xl opacity-60 animation-delay-4000 animate-blob" />
  </div>
</div>


      <style jsx global>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(40px, -60px) scale(1.15);
          }
          66% {
            transform: translate(-30px, 30px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        .animate-blob {
          animation: blob 14s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>

      <div className="relative z-10 py-6 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center sm:text-left mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-1 sm:mb-2">
            My Todos
          </h1>
          <p className="text-indigo-100 text-lg sm:text-xl font-medium">
            {activeTodos === 0
              ? "🎉 All done! You're unstoppable!"
              : `${activeTodos} ${activeTodos === 1 ? "task" : "tasks"} left`}
          </p>
        </div>

        {/* Add Todo */}
        <form
          onSubmit={addTodo}
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6"
        >
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What's next?"
            className="w-full flex-1 px-4 py-3 rounded-2xl border-2 border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-gray-800 text-base sm:text-lg transition-all min-h-[48px]"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 text-white px-6 py-3 sm:py-4 rounded-2xl font-bold text-base sm:text-lg shadow-lg transition-transform sm:hover:scale-105 min-h-[48px]"
          >
            Add
          </button>
        </form>

        {/* Filters: Search + Sort + Calendar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          {/* Left side: Title */}
          <div className="text-white text-xl sm:text-2xl font-bold">
            Explore Tasks
          </div>

          {/* Right side: Search + Sort + Calendar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
            {/* Search */}
            <div className="flex-1 w-full sm:w-auto relative">
              <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-gray-600" />
              </span>
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-2xl border-2 border-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none text-sm sm:text-base"
              />
            </div>

            {/* Sort */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "az" | "za" | "")}
              className="w-full sm:w-auto px-3 py-2 rounded-2xl border-2 border-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 text-sm sm:text-base"
            >
              <option value="">Sort</option>
              <option value="az">A → Z</option>
              <option value="za">Z → A</option>
            </select>

            {/* Calendar */}
            <div className="relative w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setShowCalendar(!showCalendar)}
                className="w-full sm:w-auto bg-gradient-to-r from-indigo-400 to-purple-500 flex items-center justify-center gap-2 px-4 py-2 rounded-full text-white shadow-lg hover:scale-105 transition-transform"
              >
                <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
                {selectedDate && (
                  <span className="text-xs sm:text-sm font-semibold">
                    {selectedDate}
                  </span>
                )}
              </button>

              {showCalendar && (
                <div className="absolute top-14 left-0 sm:left-auto sm:right-0 z-50 bg-white rounded-2xl shadow-2xl p-4 max-h-[60vh] sm:max-h-[30vh] overflow-auto custom-scrollbar">
                  <DateRange
                    editableDateInputs
                    onChange={(item: any) => {
                      setDateRange([item.selection]);
                      setSelectedDate(
                        `${item.selection.startDate.toLocaleDateString(
                          "en-CA"
                        )} - ${item.selection.endDate.toLocaleDateString(
                          "en-CA"
                        )}`
                      );
                    }}
                    moveRangeOnFirstSelection={false}
                    ranges={dateRange}
                  />

                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setDateRange(dateRange);
                        setShowCalendar(false);
                      }}
                      className="bg-gradient-to-r from-indigo-400 to-purple-500 px-4 py-2 rounded-xl text-white hover:scale-105 transition-transform"
                    >
                      Apply
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const reset = [
                          {
                            startDate: new Date(),
                            endDate: new Date(),
                            key: "selection",
                          },
                        ];
                        setDateRange(reset);
                        setSelectedDate("");
                        setShowCalendar(false);
                      }}
                      className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 transition"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Todos List */}
        <div className="space-y-4">
  {loading ? (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-16 rounded-2xl bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 animate-pulse shadow-lg"
        />
      ))}
    </div>
  ) : todos.length === 0 ? (
    <div className="text-center py-12 flex flex-col items-center justify-center gap-4">
      <div className="text-7xl sm:text-8xl mb-2 opacity-50 animate-bounce">✨</div>
      <h3 className="text-2xl sm:text-3xl font-bold text-white">
        {searchText
          ? "No tasks match your search"
          : selectedDate
          ? "No tasks in this date range"
          : "No tasks yet!"}
      </h3>
      <p className="text-gray-300 max-w-xs">
        {searchText
          ? `Try changing your search query "${searchText}" 🔍`
          : selectedDate
          ? `Try selecting a different date range`
          : "Add your first task to get started 🎉"}
      </p>
      <button
        onClick={() => setText("")}
        className="mt-4 bg-gradient-to-r from-indigo-500 to-pink-500 text-white px-6 py-2 rounded-full shadow-lg hover:scale-105 transition-transform"
      >
        Add Task
      </button>
    </div>
  ) : (
    <ul className="space-y-4">
      {todos.map((todo) => (
        <li
          key={todo._id}
          className="flex flex-row flex-wrap items-center gap-4 p-4 rounded-3xl transition-all hover:scale-[1.02] hover:shadow-2xl bg-gradient-to-r from-indigo-500/30 via-purple-500/20 to-pink-500/20 backdrop-blur-sm"
        >
          {/* Checkbox */}
          <input
            type="checkbox"
            checked={!!todo.completed}
            onChange={() => toggleTodo(todo)}
            className="w-6 h-6 accent-pink-500 cursor-pointer transition-transform hover:scale-110"
          />

          {/* Todo text / Edit */}
          <div className="flex-1 min-w-0">
            {editingId === todo._id ? (
              <div className="space-y-2 w-full">
                <input
                  autoFocus
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border-2 border-pink-400 focus:border-pink-600 focus:ring-2 focus:ring-pink-200 text-black shadow-md"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => saveEdit(todo._id)}
                    className="bg-pink-500 text-white px-4 py-2 rounded-xl font-bold hover:bg-pink-600 transition"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingId(null);
                      setEditText("");
                    }}
                    className="bg-gray-300 px-4 py-2 rounded-xl font-bold hover:bg-gray-400 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p
                onClick={() => router.push(`/todos/task/${todo._id}`)}
                className={`cursor-pointer font-semibold break-words text-white transition-all ${
                  todo.completed
                    ? "line-through text-gray-400 opacity-70"
                    : "hover:text-pink-400"
                }`}
              >
                {todo.text}
              </p>
            )}
          </div>

          {/* Action buttons */}
          {editingId !== todo._id && (
            <div className="flex gap-3 flex-shrink-0">
              <button
                onClick={() => {
                  setEditingId(todo._id);
                  setEditText(todo.text);
                }}
                className="p-2 rounded-full hover:bg-white/20 transition"
              >
                <Edit2 className="w-5 h-5 text-white hover:text-pink-400 transition" />
              </button>
              <button
                onClick={() => deleteTodo(todo._id)}
                className="p-2 rounded-full hover:bg-red-600 transition"
              >
                <Trash2 className="w-5 h-5 text-white hover:text-red-200 transition" />
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )}
</div>

      </div>
    </>
  );
}
