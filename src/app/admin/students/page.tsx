"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  Users,
  ArrowLeft,
  Search,
  Trash2,
  Download,
  Mail,
  Calendar,
  Award,
} from "lucide-react";

interface RegisteredStudent {
  id: string;
  name: string;
  email: string;
  indexNumber: string;
  createdAt: string;
  papersAttempted: number;
  totalAttempts: number;
  totalScore: number;
}

export default function AdminStudentsPage() {
  const router = useRouter();
  const [students, setStudents] = useState<RegisteredStudent[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadStudents() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/students");
      if (res.status === 401 || res.status === 403) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      setStudents(data.students || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.indexNumber.toLowerCase().includes(q)
    );
  }, [students, search]);

  async function handleDelete(student: RegisteredStudent) {
    if (
      !confirm(
        `Remove student "${student.name}" (${student.email}) and all their submissions?`
      )
    ) {
      return;
    }
    await fetch(`/api/admin/students?id=${encodeURIComponent(student.id)}`, {
      method: "DELETE",
    });
    loadStudents();
  }

  function exportCSV() {
    const header = ["Index Number", "Name", "Email", "Papers Attempted", "Total Score", "Registered Date"];
    const rows = filtered.map((s) => [
      s.indexNumber,
      `"${s.name.replace(/"/g, '""')}"`,
      s.email,
      s.papersAttempted,
      s.totalScore,
      new Date(s.createdAt).toLocaleString(),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ictezy-students-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/15 pb-6 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-slate-400 hover:text-[#4dffab]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              BACK TO ADMIN CORE
            </Link>
            <h1 className="mt-1 flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
              <Users className="h-7 w-7 text-[#00ff88]" />
              Registered Students ({students.length})
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              View every student registered on ICT Ezy, track their paper activity, and export student lists.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="flex w-full items-center gap-2 rounded-xl border border-slate-700/80 bg-[#07110c] px-3.5 py-2 sm:w-64">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, ID..."
                className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>

            {filtered.length > 0 && (
              <button
                type="button"
                onClick={exportCSV}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#00ff88]/40 bg-emerald-500/10 px-4 py-2 text-xs font-bold text-[#4dffab] transition hover:bg-emerald-500/20"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            )}
          </div>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="mt-6 space-y-3 md:hidden">
          {loading ? (
            <div className="hud-panel rounded-2xl p-8 text-center font-mono-tech text-xs text-slate-400">
              LOADING STUDENTS...
            </div>
          ) : filtered.length === 0 ? (
            <div className="hud-panel rounded-2xl p-8 text-center text-sm text-slate-400">
              No registered students found.
            </div>
          ) : (
            filtered.map((s) => (
              <div key={s.id} className="hud-panel rounded-2xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#00ff88]">
                      {s.indexNumber}
                    </span>
                    <div className="mt-1.5 font-semibold text-white">{s.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <Mail className="h-3 w-3" />
                      {s.email}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(s)}
                    className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:border-rose-500 hover:text-rose-400"
                    title="Remove student"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 font-mono-tech text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                  <span>{s.papersAttempted} Papers</span>
                  <span className="flex items-center gap-1 font-bold text-[#4dffab]">
                    <Award className="h-3.5 w-3.5" />
                    {s.totalScore} pts
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hud-panel mt-6 hidden overflow-hidden rounded-2xl md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-emerald-500/15 bg-slate-950/70 font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Index ID</th>
                  <th className="px-6 py-4">Student Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4 text-center">Papers Done</th>
                  <th className="px-6 py-4 text-right">Total Score</th>
                  <th className="px-6 py-4">Registered</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center font-mono-tech text-xs text-slate-400"
                    >
                      LOADING STUDENTS...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-400">
                      No registered students found yet.
                    </td>
                  </tr>
                ) : (
                  filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-emerald-500/5">
                      <td className="px-6 py-4 font-mono-tech text-xs font-bold text-[#00ff88]">
                        {s.indexNumber}
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">
                        {s.name}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-300">
                        {s.email}
                      </td>
                      <td className="px-6 py-4 text-center font-mono-tech text-xs text-slate-300">
                        {s.papersAttempted}
                      </td>
                      <td className="px-6 py-4 text-right font-mono-tech text-sm font-bold text-[#4dffab]">
                        {s.totalScore}
                      </td>
                      <td className="px-6 py-4 font-mono-tech text-xs text-slate-400">
                        {new Date(s.createdAt).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(s)}
                          className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-400 transition hover:border-rose-500 hover:text-rose-400"
                          title="Remove student"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
