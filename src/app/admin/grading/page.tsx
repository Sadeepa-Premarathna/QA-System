"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  ClipboardCheck,
  ArrowLeft,
  CheckCircle2,
  Hourglass,
  ExternalLink,
  FileText,
  Save,
  Trophy,
  AlertCircle,
} from "lucide-react";

interface SubmissionItem {
  id: string;
  attachmentUrl: string | null;
  attachmentType: string | null;
  attachmentName: string | null;
  textNote: string | null;
  allocatedMarks: number | null;
  adminFeedback: string | null;
  question: {
    id: string;
    orderIndex: number;
    prompt: string;
    maxMarks: number;
    markingHint: string | null;
  };
  attempt: {
    id: string;
    submittedAt: string;
    mcqScore: number;
    essayScore: number;
    totalScore: number;
    user: {
      id: string;
      name: string;
      email: string;
      indexNumber: string | null;
    };
    paper: {
      id: string;
      title: string;
      subject: string;
    };
  };
}

export default function AdminGradingPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"pending" | "graded" | "all">("pending");
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [counts, setCounts] = useState({ pending: 0, graded: 0, all: 0 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [marksInput, setMarksInput] = useState<string>("");
  const [feedbackInput, setFeedbackInput] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadSubmissions(activeFilter: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/submissions?filter=${activeFilter}`);
      if (res.status === 403 || res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      const list: SubmissionItem[] = data.submissions || [];
      setSubmissions(list);
      setCounts(data.counts || { pending: 0, graded: 0, all: 0 });
      if (list.length > 0) {
        const stillExists = list.find((s) => s.id === selectedId);
        const pick = stillExists || list[0];
        setSelectedId(pick.id);
        setMarksInput(
          pick.allocatedMarks !== null ? String(pick.allocatedMarks) : ""
        );
        setFeedbackInput(pick.adminFeedback || "");
      } else {
        setSelectedId(null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubmissions(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const activeSub = submissions.find((s) => s.id === selectedId) || null;

  function selectItem(item: SubmissionItem) {
    setSelectedId(item.id);
    setMarksInput(
      item.allocatedMarks !== null ? String(item.allocatedMarks) : ""
    );
    setFeedbackInput(item.adminFeedback || "");
    setError("");
    setToast("");
  }

  async function handleAllocateMarks(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSub) return;
    setError("");
    setToast("");
    setSaving(true);
    try {
      const res = await fetch("/api/admin/grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answerId: activeSub.id,
          allocatedMarks: Number(marksInput),
          adminFeedback: feedbackInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to allocate marks.");
        setSaving(false);
        return;
      }
      setToast(
        `Allocated ${marksInput}/${activeSub.question.maxMarks} marks to ${activeSub.attempt.user.name}. Leaderboard updated!`
      );
      await loadSubmissions(filter);
    } catch {
      setError("Network error while saving marks.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-emerald-500/15 pb-6">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-slate-400 hover:text-[#4dffab]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              BACK TO ADMIN CORE
            </Link>
            <h1 className="mt-1 flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
              <ClipboardCheck className="h-7 w-7 text-amber-400" />
              Essay Grading & Marks Allocation Console
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {(["pending", "graded", "all"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`rounded-xl px-4 py-2 font-mono-tech text-xs font-bold uppercase transition ${
                  filter === tab
                    ? "bg-[#00ff88] text-slate-950"
                    : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white"
                }`}
              >
                {tab} ({counts[tab]})
              </button>
            ))}
          </div>
        </div>

        {toast && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              {toast}
            </span>
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-1 font-mono-tech font-bold text-emerald-300 hover:underline"
            >
              <Trophy className="h-3.5 w-3.5" />
              View Leaderboard →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Queue */}
          <div className="space-y-2.5 lg:col-span-4">
            {loading ? (
              <div className="hud-panel rounded-2xl p-8 text-center font-mono-tech text-xs text-slate-400">
                LOADING QUEUE...
              </div>
            ) : submissions.length === 0 ? (
              <div className="hud-panel rounded-2xl p-8 text-center">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                <p className="mt-3 text-sm font-semibold text-white">
                  No {filter} essay submissions!
                </p>
              </div>
            ) : (
              submissions.map((item) => {
                const isSelected = item.id === selectedId;
                const isGraded = item.allocatedMarks !== null;
                return (
                  <button
                    key={item.id}
                    onClick={() => selectItem(item)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-[#00ff88] bg-emerald-500/12 shadow-[0_0_24px_-8px_rgba(0,255,136,0.4)]"
                        : "border-slate-800/90 bg-[#07110c]/80 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white">
                        {item.attempt.user.name}
                      </span>
                      {isGraded ? (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-emerald-300">
                          {item.allocatedMarks}/{item.question.maxMarks}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-amber-300">
                          <Hourglass className="h-3 w-3" />
                          PENDING
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-mono-tech text-[11px] text-[#00ff88]">
                      {item.attempt.user.indexNumber} • {item.attempt.paper.subject}
                    </div>
                    <div className="mt-1.5 line-clamp-1 text-xs text-slate-400">
                      {item.attempt.paper.title}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Split-Screen Grader */}
          <div className="lg:col-span-8">
            {!activeSub ? (
              <div className="hud-panel flex h-96 items-center justify-center rounded-2xl p-8 text-center text-sm text-slate-500">
                Select an essay submission from the left queue to inspect and allocate marks.
              </div>
            ) : (
              <div className="hud-panel rounded-2xl p-6">
                {/* Student & Question Context */}
                <div className="border-b border-slate-800 pb-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-tech text-xs text-[#00ff88] uppercase">
                      {activeSub.attempt.paper.title}
                    </span>
                    <span className="font-mono-tech text-xs text-slate-400">
                      STUDENT: <strong className="text-white">{activeSub.attempt.user.name}</strong> ({activeSub.attempt.user.indexNumber})
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm font-medium leading-relaxed text-white">
                    {activeSub.question.prompt}
                  </p>
                  {activeSub.question.markingHint && (
                    <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-950/25 px-3.5 py-2.5 text-xs text-emerald-200">
                      <span className="font-mono-tech font-bold uppercase text-[#00ff88]">
                        Marking Scheme:{" "}
                      </span>
                      {activeSub.question.markingHint}
                    </div>
                  )}
                </div>

                {/* Uploaded Image or PDF Viewer */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono-tech text-xs text-slate-400 uppercase">
                      Student Uploaded Answer ({activeSub.attachmentType || "NONE"})
                    </span>
                    {activeSub.attachmentUrl && (
                      <a
                        href={activeSub.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono-tech text-xs text-[#00ff88] hover:underline"
                      >
                        Open Fullscreen <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>

                  {activeSub.attachmentUrl ? (
                    activeSub.attachmentType === "PDF" ? (
                      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                        <iframe
                          src={activeSub.attachmentUrl}
                          className="h-[420px] w-full"
                          title="Student PDF Submission"
                        />
                      </div>
                    ) : (
                      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-3">
                        <img
                          src={activeSub.attachmentUrl}
                          alt="Student Essay Submission"
                          className="mx-auto max-h-[420px] rounded-lg object-contain"
                        />
                      </div>
                    )
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-6 text-xs text-slate-400">
                      <FileText className="h-5 w-5 text-slate-600" />
                      Student did not attach an image or PDF file for this question.
                    </div>
                  )}

                  {activeSub.textNote && (
                    <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs text-slate-300">
                      <span className="font-mono-tech text-slate-500 uppercase">
                        Student Note:{" "}
                      </span>
                      {activeSub.textNote}
                    </div>
                  )}
                </div>

                {/* Marks Allocation Form */}
                <form
                  onSubmit={handleAllocateMarks}
                  className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-950/10 p-5"
                >
                  <div className="font-mono-tech text-xs font-bold text-amber-300 uppercase">
                    // ALLOCATE MARKS (MAX {activeSub.question.maxMarks} PTS)
                  </div>

                  {error && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                      <AlertCircle className="h-4 w-4 text-rose-400" />
                      {error}
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-4">
                      <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-300 uppercase">
                        Marks Awarded
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          required
                          min={0}
                          max={activeSub.question.maxMarks}
                          step={0.5}
                          value={marksInput}
                          onChange={(e) => setMarksInput(e.target.value)}
                          placeholder="0.0"
                          className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono-tech text-lg font-bold text-[#4dffab] outline-none focus:border-[#00ff88]"
                        />
                        <span className="font-mono-tech text-sm text-slate-400">
                          /{activeSub.question.maxMarks}
                        </span>
                      </div>

                      {/* Quick percentage buttons */}
                      <div className="mt-2 flex gap-1.5">
                        {[0.5, 0.75, 0.9, 1].map((pct) => {
                          const val =
                            Math.round(activeSub.question.maxMarks * pct * 2) / 2;
                          return (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => setMarksInput(String(val))}
                              className="flex-1 rounded-md border border-slate-800 bg-slate-900 py-1 font-mono-tech text-[10px] text-slate-300 hover:border-[#00ff88] hover:text-[#4dffab]"
                            >
                              {val}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="sm:col-span-8">
                      <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-300 uppercase">
                        Examiner Feedback (Optional)
                      </label>
                      <textarea
                        rows={3}
                        value={feedbackInput}
                        onChange={(e) => setFeedbackInput(e.target.value)}
                        placeholder="Great diagram! Deducted 1 mark for missing truth table label..."
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50 glow-cyan"
                    >
                      <Save className="h-4 w-4" />
                      {saving
                        ? "Allocating Marks..."
                        : "Save Marks & Sync Leaderboard"}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
