"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  Sparkles,
  ClipboardCheck,
  FileText,
  Trash2,
  Eye,
  Plus,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Trophy,
  Users,
  Pencil,
} from "lucide-react";

interface AdminPaper {
  id: string;
  title: string;
  subject: string;
  durationMinutes: number;
  status: string;
  mcqCount: number;
  essayCount: number;
  totalMarks: number;
  attemptsCount: number;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [papers, setPapers] = useState<AdminPaper[]>([]);
  const [pendingEssays, setPendingEssays] = useState(0);
  const [gradedEssays, setGradedEssays] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);

  async function loadAdminData() {
    setLoading(true);
    try {
      const meRes = await fetch("/api/auth/me");
      const meData = await meRes.json();
      if (!meData.user || meData.user.role !== "ADMIN") {
        router.push("/login");
        return;
      }

      const [papersRes, subRes, stuRes] = await Promise.all([
        fetch("/api/papers"),
        fetch("/api/admin/submissions?filter=pending"),
        fetch("/api/admin/students"),
      ]);
      const pData = await papersRes.json();
      const sData = await subRes.json();
      const stData = await stuRes.json();

      setPapers(pData.papers || []);
      setPendingEssays(sData.counts?.pending ?? 0);
      setGradedEssays(sData.counts?.graded ?? 0);
      setStudentCount(stData.totalCount ?? 0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggleStatus(paper: AdminPaper) {
    const nextStatus = paper.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    await fetch(`/api/papers/${paper.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    loadAdminData();
  }

  async function deletePaper(id: string) {
    if (!confirm("Delete this paper and all its attempts permanently?")) return;
    await fetch(`/api/papers/${id}`, { method: "DELETE" });
    loadAdminData();
  }

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/15 pb-8 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-emerald-400 uppercase">
              <ShieldCheck className="h-4 w-4" />
              ADMIN COMMAND CENTER
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              ICT Ezy Operations Core
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Generate papers from screenshots with Gemini AI, allocate essay marks, and control live exams.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/papers/new"
              className="inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-[#33ff9f] glow-cyan"
            >
              <Sparkles className="h-4 w-4" />
              AI Paper Studio (Screenshots)
            </Link>
            <Link
              href="/admin/grading"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 px-5 py-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
            >
              <ClipboardCheck className="h-4 w-4" />
              Grade Essays ({pendingEssays} Pending)
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/admin/students"
            className="hud-panel hud-panel-hover block rounded-2xl p-6"
          >
            <div className="flex items-center justify-between font-mono-tech text-xs text-[#00ff88] uppercase">
              <span>Registered Students</span>
              <Users className="h-4 w-4" />
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-[#00ff88]">
              {studentCount}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Click to view full student list →
            </div>
          </Link>

          <div className="hud-panel rounded-2xl p-6">
            <div className="font-mono-tech text-xs text-slate-400 uppercase">
              Total Exam Papers
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-[#4dffab]">
              {papers.length}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {papers.filter((p) => p.status === "PUBLISHED").length} published live
            </div>
          </div>

          <Link
            href="/admin/grading"
            className="hud-panel hud-panel-hover block rounded-2xl p-6"
          >
            <div className="font-mono-tech text-xs text-amber-300 uppercase">
              Pending Essay Reviews
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-amber-300">
              {pendingEssays}
            </div>
            <div className="mt-1 text-xs text-slate-400">
              Click to open Split-Screen Grading Console →
            </div>
          </Link>

          <Link
            href="/leaderboard"
            className="hud-panel hud-panel-hover block rounded-2xl p-6"
          >
            <div className="font-mono-tech text-xs text-emerald-300 uppercase">
              Graded Essays Synced
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-emerald-300">
              {gradedEssays}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
              <Trophy className="h-3.5 w-3.5 text-amber-400" />
              Live on Leaderboard →
            </div>
          </Link>
        </div>

        {/* Papers Management Table */}
        <div className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <FileText className="h-5 w-5 text-[#00ff88]" />
              Managed Papers
            </h2>
            <Link
              href="/admin/papers/new"
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-[#00ff88] hover:text-[#4dffab]"
            >
              <Plus className="h-4 w-4" />
              NEW PAPER
            </Link>
          </div>

          {/* Mobile Paper Cards (< md) */}
          <div className="space-y-3 md:hidden">
            {loading ? (
              <div className="hud-panel rounded-2xl p-8 text-center font-mono-tech text-xs text-slate-400">
                LOADING PAPERS...
              </div>
            ) : papers.length === 0 ? (
              <div className="hud-panel rounded-2xl p-8 text-center text-sm text-slate-400">
                No papers created yet. Launch AI Paper Studio to create one!
              </div>
            ) : (
              papers.map((p) => (
                <div key={p.id} className="hud-panel rounded-2xl p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-[10px] text-[#4dffab]">
                        {p.subject}
                      </span>
                      <div className="mt-1.5 font-semibold text-white">
                        {p.title}
                      </div>
                      <div className="mt-1 font-mono-tech text-[11px] text-slate-400">
                        {p.mcqCount} MCQ • {p.essayCount} Essay • {p.totalMarks} pts • {p.attemptsCount} attempts
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-3">
                    <button
                      onClick={() => toggleStatus(p)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px] font-bold ${
                        p.status === "PUBLISHED"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {p.status === "PUBLISHED" ? (
                        <ToggleRight className="h-4 w-4" />
                      ) : (
                        <ToggleLeft className="h-4 w-4" />
                      )}
                      {p.status}
                    </button>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/papers/${p.id}/edit`}
                        className="rounded-lg border border-[#00ff88]/40 bg-emerald-500/10 p-2 text-[#4dffab]"
                        title="Edit Paper"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/papers/${p.id}`}
                        className="rounded-lg border border-slate-700 bg-slate-900/70 p-2 text-slate-300"
                        title="Preview Paper"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => deletePaper(p.id)}
                        className="rounded-lg border border-slate-700 bg-slate-900/70 p-2 text-rose-400"
                        title="Delete Paper"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Papers Table (>= md) */}
          <div className="hud-panel hidden overflow-hidden rounded-2xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-emerald-500/15 bg-slate-950/70 font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4">Paper Title</th>
                    <th className="px-6 py-4">Subject</th>
                    <th className="px-6 py-4 text-center">Structure</th>
                    <th className="px-6 py-4 text-center">Attempts</th>
                    <th className="px-6 py-4 text-center">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center font-mono-tech text-xs text-slate-400">
                        LOADING PAPERS...
                      </td>
                    </tr>
                  ) : papers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                        No papers created yet. Launch AI Paper Studio to create one from screenshots!
                      </td>
                    </tr>
                  ) : (
                    papers.map((p) => (
                      <tr key={p.id} className="hover:bg-emerald-500/5">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-white">{p.title}</div>
                          <div className="font-mono-tech text-[11px] text-slate-500">
                            {p.durationMinutes} min • {p.totalMarks} total marks
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono-tech text-[11px] text-[#4dffab]">
                            {p.subject}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center font-mono-tech text-xs text-slate-300">
                          {p.mcqCount} MCQ • {p.essayCount} Essay
                        </td>
                        <td className="px-6 py-4 text-center font-mono-tech text-xs text-slate-300">
                          {p.attemptsCount}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => toggleStatus(p)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px] font-bold transition ${
                              p.status === "PUBLISHED"
                                ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                                : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                            }`}
                          >
                            {p.status === "PUBLISHED" ? (
                              <ToggleRight className="h-4 w-4" />
                            ) : (
                              <ToggleLeft className="h-4 w-4" />
                            )}
                            {p.status}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              href={`/admin/papers/${p.id}/edit`}
                              className="rounded-lg border border-[#00ff88]/40 bg-emerald-500/10 p-2 text-[#4dffab] hover:bg-emerald-500/20"
                              title="Edit Paper"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            <Link
                              href={`/papers/${p.id}`}
                              className="rounded-lg border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-[#00ff88] hover:text-[#4dffab]"
                              title="Preview Paper"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                            <button
                              onClick={() => deletePaper(p.id)}
                              className="rounded-lg border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-rose-500 hover:text-rose-400"
                              title="Delete Paper"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
