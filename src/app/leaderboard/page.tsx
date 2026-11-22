"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Trophy, Medal, Filter, Zap, Hourglass, Target } from "lucide-react";

interface LeaderboardRow {
  rank: number;
  userId: string;
  name: string;
  indexNumber: string;
  papersCompleted: number;
  mcqScore: number;
  essayScore: number;
  totalScore: number;
  maxPossibleScore: number;
  accuracyPercent: number;
  pendingEssays: number;
}

interface PaperOption {
  id: string;
  title: string;
  subject: string;
}

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [papers, setPapers] = useState<PaperOption[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?paperId=${encodeURIComponent(selectedPaper)}`)
      .then((r) => r.json())
      .then((d) => {
        setRows(d.leaderboard || []);
        setPapers(d.papers || []);
      })
      .finally(() => setLoading(false));
  }, [selectedPaper]);

  const top3 = rows.slice(0, 3);

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/15 pb-8 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-[#00ff88] uppercase">
              <Zap className="h-3.5 w-3.5" />
              LIVE TELEMETRY RANKINGS
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              ICT Ezy Leaderboard
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Combined auto-graded MCQ scores + Examiner-verified Essay marks in real time.
            </p>
          </div>

          {/* Paper Filter */}
          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            <Filter className="h-4 w-4 shrink-0 text-[#00ff88]" />
            <select
              value={selectedPaper}
              onChange={(e) => setSelectedPaper(e.target.value)}
              className="w-full max-w-full truncate rounded-xl border border-emerald-500/30 bg-[#07110c] px-3.5 py-2.5 text-xs font-semibold text-white outline-none focus:border-[#00ff88] sm:w-64"
            >
              <option value="ALL">All Papers (Global Ranking)</option>
              {papers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.subject} — {p.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Top 3 Cyber Podium */}
        {!loading && top3.length > 0 && (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {top3.map((student, idx) => {
              const colors =
                idx === 0
                  ? {
                      border: "border-amber-400/50",
                      badge: "bg-amber-400 text-slate-950",
                      glow: "shadow-[0_0_35px_-10px_rgba(251,191,36,0.45)]",
                      label: "RANK 01 // APEX",
                      text: "text-amber-300",
                    }
                  : idx === 1
                  ? {
                      border: "border-[#00ff88]/45",
                      badge: "bg-[#00ff88] text-slate-950",
                      glow: "shadow-[0_0_35px_-10px_rgba(0,255,136,0.35)]",
                      label: "RANK 02 // ELITE",
                      text: "text-[#4dffab]",
                    }
                  : {
                      border: "border-emerald-400/40",
                      badge: "bg-emerald-400 text-slate-950",
                      glow: "shadow-[0_0_35px_-10px_rgba(16,185,129,0.3)]",
                      label: "RANK 03 // VANGUARD",
                      text: "text-emerald-300",
                    };

              return (
                <div
                  key={student.userId}
                  className={`hud-panel relative overflow-hidden rounded-2xl border p-6 ${colors.border} ${colors.glow}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-mono-tech text-[11px] font-bold ${colors.text}`}>
                      {colors.label}
                    </span>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono-tech text-sm font-black ${colors.badge}`}
                    >
                      {idx === 0 ? <Trophy className="h-5 w-5" /> : <Medal className="h-5 w-5" />}
                    </div>
                  </div>

                  <div className="mt-5">
                    <h2 className="font-display text-xl font-bold text-white">
                      {student.name}
                    </h2>
                    <div className="font-mono-tech text-xs text-slate-400">
                      {student.indexNumber}
                    </div>
                  </div>

                  <div className="mt-6 flex items-end justify-between border-t border-slate-800/80 pt-4">
                    <div>
                      <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                        TOTAL SCORE
                      </div>
                      <div className={`font-mono-tech text-3xl font-bold ${colors.text}`}>
                        {student.totalScore}
                        <span className="text-sm text-slate-500">
                          /{student.maxPossibleScore}
                        </span>
                      </div>
                    </div>
                    <div className="text-right font-mono-tech text-xs text-slate-300">
                      <div>MCQ: {student.mcqScore}</div>
                      <div className="text-emerald-300">ESSAY: {student.essayScore}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Mobile Cards View (< md) */}
        <div className="mt-8 space-y-3 md:hidden">
          {loading ? (
            <div className="hud-panel rounded-2xl p-8 text-center font-mono-tech text-xs text-slate-400">
              SYNCING LEADERBOARD TELEMETRY...
            </div>
          ) : rows.length === 0 ? (
            <div className="hud-panel rounded-2xl p-8 text-center text-sm text-slate-400">
              No ranked submissions for this selection yet.
            </div>
          ) : (
            rows.map((r) => (
              <div key={r.userId} className="hud-panel rounded-2xl p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono-tech text-xs font-bold ${
                        r.rank === 1
                          ? "bg-amber-400 text-slate-950"
                          : r.rank === 2
                          ? "bg-[#00ff88] text-slate-950"
                          : r.rank === 3
                          ? "bg-emerald-400 text-slate-950"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      #{r.rank}
                    </span>
                    <div>
                      <div className="font-semibold text-white">{r.name}</div>
                      <div className="font-mono-tech text-[11px] text-slate-400">
                        {r.indexNumber} • {r.papersCompleted} Paper
                        {r.papersCompleted !== 1 ? "s" : ""}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tech text-lg font-bold text-[#4dffab]">
                      {r.totalScore}
                      <span className="text-xs font-normal text-slate-500">
                        /{r.maxPossibleScore}
                      </span>
                    </div>
                    <div className="font-mono-tech text-[10px] text-slate-400">
                      {r.accuracyPercent}% ACC
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2.5 font-mono-tech text-[11px]">
                  <span className="text-lime-300">MCQ: {r.mcqScore}</span>
                  <span className="text-emerald-300">ESSAY: {r.essayScore}</span>
                  {r.pendingEssays > 0 ? (
                    <span className="text-amber-300">{r.pendingEssays} pending</span>
                  ) : (
                    <span className="text-slate-500">GRADED</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Full Telemetry Table (Desktop >= md) */}
        <div className="hud-panel mt-10 hidden overflow-hidden rounded-2xl md:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-emerald-500/15 bg-slate-950/70 font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Rank</th>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4 text-center">Papers</th>
                  <th className="px-6 py-4 text-right">MCQ Pts</th>
                  <th className="px-6 py-4 text-right">Essay Pts</th>
                  <th className="px-6 py-4 text-right">MCQ Accuracy</th>
                  <th className="px-6 py-4 text-right">Total Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center font-mono-tech text-xs text-slate-400">
                      SYNCING LEADERBOARD TELEMETRY...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                      No ranked submissions for this selection yet.
                    </td>
                  </tr>
                ) : (
                  rows.map((r) => (
                    <tr
                      key={r.userId}
                      className="transition hover:bg-emerald-500/5"
                    >
                      <td className="px-6 py-4 font-mono-tech font-bold">
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs ${
                            r.rank === 1
                              ? "bg-amber-400 text-slate-950"
                              : r.rank === 2
                              ? "bg-[#00ff88] text-slate-950"
                              : r.rank === 3
                              ? "bg-emerald-400 text-slate-950"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          #{r.rank}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-white">{r.name}</div>
                        <div className="flex items-center gap-2 font-mono-tech text-[11px] text-slate-400">
                          <span>{r.indexNumber}</span>
                          {r.pendingEssays > 0 && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                              <Hourglass className="h-2.5 w-2.5" />
                              {r.pendingEssays} pending
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center font-mono-tech text-slate-300">
                        {r.papersCompleted}
                      </td>
                      <td className="px-6 py-4 text-right font-mono-tech text-lime-300">
                        {r.mcqScore}
                      </td>
                      <td className="px-6 py-4 text-right font-mono-tech text-emerald-300">
                        {r.essayScore}
                      </td>
                      <td className="px-6 py-4 text-right font-mono-tech">
                        <span className="inline-flex items-center gap-1 text-slate-300">
                          <Target className="h-3.5 w-3.5 text-[#00ff88]" />
                          {r.accuracyPercent}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right font-mono-tech text-base font-bold text-[#4dffab]">
                        {r.totalScore}
                        <span className="text-xs font-normal text-slate-500">
                          /{r.maxPossibleScore}
                        </span>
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
