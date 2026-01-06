"use client";

import { useEffect, useState } from "react";
import { CheckCircle, Circle, XCircle } from "lucide-react";

interface Todo {
  _id: string;
  text: string;
  completed?: boolean;
}

interface Stats {
  total: number;
  completed: number;
  pending: number;
  completedPercent: number;
}

export default function StatsPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    completed: 0,
    pending: 0,
    completedPercent: 0,
  });

  async function loadTodos() {
    setLoading(true);
    try {
      const res = await fetch("/api/todos");
      const data = await res.json();
      if (data.success) {
        setTodos(data.todos);
        calculateStats(data.todos);
      }
    } catch (err) {
      console.error("Failed to load todos");
    } finally {
      setLoading(false);
    }
  }

  function calculateStats(todos: Todo[]) {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const pending = total - completed;
    const completedPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

    setStats({ total, completed, pending, completedPercent });
  }

  useEffect(() => {
    loadTodos();
  }, []);

  const StatCard = ({ icon, title, value }: any) => (
    <div className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-indigo-500/30 via-purple-500/20 to-pink-500/20 backdrop-blur-sm shadow-lg transition-transform hover:scale-105">
      <div className="text-white">{icon}</div>
      <div>
        <p className="text-white/80 font-medium">{title}</p>
        <p className="text-white text-xl sm:text-2xl font-bold">{value}</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat filter blur-lg"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1538370965047-78c8f3e0c14e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2340&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-72 h-72 bg-purple-600 rounded-full mix-blend-screen filter blur-3xl opacity-60 animate-blob" />
          <div className="absolute top-32 right-10 w-64 h-64 bg-pink-600 rounded-full mix-blend-screen filter blur-3xl opacity-60 animation-delay-2000 animate-blob" />
          <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-indigo-600 rounded-full mix-blend-screen filter blur-3xl opacity-60 animation-delay-4000 animate-blob" />
        </div>
      </div>

      <style jsx global>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(40px, -60px) scale(1.15); }
          66% { transform: translate(-30px, 30px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 14s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>

      <div className="relative z-10 py-6 px-4 sm:px-6 md:px-8 max-w-4xl mx-auto min-h-screen flex flex-col items-center">
        {/* Header */}
        <div className="text-center sm:text-left mb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2 flex items-center justify-center sm:justify-start gap-2">
            Todo Statistics
            <CheckCircle className="w-7 h-7 text-green-400" />
          </h1>
          <p className="text-indigo-100 text-lg sm:text-xl font-medium">
            Overview of your tasks progress
          </p>
        </div>

        {/* Stats Grid */}
        {loading ? (
          <p className="text-white/80 text-center mt-20">Loading stats...</p>
        ) : stats.total === 0 ? (
          <p className="text-white/80 text-center mt-20">
            No todos yet. Add some tasks to see statistics!
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 w-full">
            <StatCard
              icon={<Circle className="w-10 h-10 text-indigo-400" />}
              title="Total Todos"
              value={stats.total}
            />
            <StatCard
              icon={<CheckCircle className="w-10 h-10 text-green-400" />}
              title="Completed"
              value={`${stats.completed} (${stats.completedPercent}%)`}
            />
            <StatCard
              icon={<XCircle className="w-10 h-10 text-yellow-400" />}
              title="Pending"
              value={stats.pending}
            />
            <StatCard
              icon={<CheckCircle className="w-10 h-10 text-purple-400" />}
              title="Completion Rate"
              value={`${stats.completedPercent}%`}
            />
          </div>
        )}
      </div>
    </>
  );
}
