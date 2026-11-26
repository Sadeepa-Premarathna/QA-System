"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import RichQuestionContent from "@/components/RichQuestionContent";
import {
  Clock,
  ListChecks,
  FileImage,
  Upload,
  CheckCircle2,
  XCircle,
  Flag,
  Send,
  FileText,
  Trophy,
  ArrowLeft,
  Hourglass,
  ExternalLink,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface QuestionItem {
  id: string;
  orderIndex: number;
  type: "MCQ" | "ESSAY";
  prompt: string;
  options: string[];
  maxMarks: number;
  referenceImage?: string | null;
  correctOption?: number | null;
  markingHint?: string | null;
}

interface AnswerRecord {
  id: string;
  questionId: string;
  selectedOption: number | null;
  isCorrect: boolean | null;
  attachmentUrl: string | null;
  attachmentType: string | null;
  attachmentName: string | null;
  textNote: string | null;
  allocatedMarks: number | null;
  adminFeedback: string | null;
}

interface AttemptRecord {
  id: string;
  status: string;
  mcqScore: number;
  essayScore: number;
  totalScore: number;
  maxPossibleScore: number;
  mcqCorrectCount: number;
  mcqTotalCount: number;
  submittedAt: string;
  answers: AnswerRecord[];
}

interface PaperData {
  id: string;
  title: string;
  subject: string;
  description?: string | null;
  durationMinutes: number;
  questions: QuestionItem[];
}

export default function PaperExamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [paper, setPaper] = useState<PaperData | null>(null);
  const [attempt, setAttempt] = useState<AttemptRecord | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Exam state
  const [activeTab, setActiveTab] = useState<"MCQ" | "ESSAY">("MCQ");
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [essayAnswers, setEssayAnswers] = useState<
    Record<
      string,
      {
        attachmentUrl?: string;
        attachmentType?: string;
        attachmentName?: string;
        textNote?: string;
      }
    >
  >({});
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  async function loadPaper() {
    setLoading(true);
    try {
      const res = await fetch(`/api/papers/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load paper.");
        setLoading(false);
        return;
      }
      setPaper(data.paper);
      setAttempt(data.myAttempt || null);
      setSecondsLeft((data.paper.durationMinutes || 45) * 60);

      const hasMcqs = data.paper.questions.some(
        (q: QuestionItem) => q.type === "MCQ"
      );
      setActiveTab(hasMcqs ? "MCQ" : "ESSAY");
    } catch {
      setError("Network error loading paper.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPaper();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Countdown timer while attempting
  useEffect(() => {
    if (!paper || (attempt && !retrying) || secondsLeft <= 0) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [paper, attempt, retrying, secondsLeft]);

  function formatTimer(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  async function handleEssayUpload(questionId: string, file: File) {
    setUploadingId(questionId);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
        return;
      }
      setEssayAnswers((prev) => ({
        ...prev,
        [questionId]: {
          ...prev[questionId],
          attachmentUrl: data.url,
          attachmentType: data.type,
          attachmentName: data.filename,
        },
      }));
    } catch {
      setError("File upload failed.");
    } finally {
      setUploadingId(null);
    }
  }

  async function handleSubmitExam() {
    if (!paper) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paperId: paper.id,
          mcqAnswers,
          essayAnswers,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Submission failed.");
        setSubmitting(false);
        return;
      }
      setRetrying(false);
      await loadPaper();
    } catch {
      setError("Network error while submitting.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
        <Navbar />
        <div className="mx-auto max-w-5xl px-4 py-20 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#00ff88] border-t-transparent" />
          <p className="mt-4 font-mono-tech text-xs text-[#4dffab] uppercase">
            INITIALIZING EXAM HUD...
          </p>
        </div>
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
        <Navbar />
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="mt-3 font-display text-2xl font-bold text-white">
            {error || "Paper not found"}
          </h1>
          <Link
            href="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-5 py-2.5 text-sm font-bold text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Arena
          </Link>
        </div>
      </div>
    );
  }

  const mcqs = paper.questions.filter((q) => q.type === "MCQ");
  const essays = paper.questions.filter((q) => q.type === "ESSAY");
  const showResults = Boolean(attempt) && !retrying;

  // ======================================================
  // RESULTS VIEW (After submission)
  // ======================================================
  if (showResults && attempt) {
    const answerByQ = new Map(attempt.answers.map((a) => [a.questionId, a]));
    return (
      <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
        <Navbar />
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-xs font-mono-tech text-slate-400 hover:text-[#4dffab]"
            >
              <ArrowLeft className="h-4 w-4" />
              BACK TO ARENA
            </Link>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setMcqAnswers({});
                  setEssayAnswers({});
                  setFlagged({});
                  setSecondsLeft(paper.durationMinutes * 60);
                  setRetrying(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-[#00ff88]/50 hover:text-[#4dffab]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Attempt Again
              </button>
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-[#33ff9f]"
              >
                <Trophy className="h-3.5 w-3.5" />
                Live Leaderboard
              </Link>
            </div>
          </div>

          {/* Score Telemetry Banner */}
          <div className="hud-panel rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="font-mono-tech text-xs text-[#00ff88] uppercase">
                  // ASSESSMENT TELEMETRY REPORT
                </span>
                <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  {paper.title}
                </h1>
              </div>
              {attempt.status === "GRADED" ? (
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-1.5 font-mono-tech text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  FULLY GRADED
                </span>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/15 px-4 py-1.5 font-mono-tech text-xs font-bold text-amber-300">
                  <Hourglass className="h-4 w-4" />
                  ESSAYS UNDER EXAMINER REVIEW
                </span>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl border border-[#00ff88]/30 bg-emerald-500/10 p-4">
                <div className="font-mono-tech text-[11px] text-[#4dffab] uppercase">
                  Total Score
                </div>
                <div className="mt-1 font-mono-tech text-2xl font-bold text-white">
                  {attempt.totalScore}
                  <span className="text-sm text-slate-400">
                    /{attempt.maxPossibleScore}
                  </span>
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="font-mono-tech text-[11px] text-slate-400 uppercase">
                  MCQ Score (Auto)
                </div>
                <div className="mt-1 font-mono-tech text-2xl font-bold text-emerald-300">
                  {attempt.mcqScore}
                </div>
                <div className="text-[11px] text-slate-500">
                  {attempt.mcqCorrectCount}/{attempt.mcqTotalCount} correct
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="font-mono-tech text-[11px] text-slate-400 uppercase">
                  Essay Score
                </div>
                <div className="mt-1 font-mono-tech text-2xl font-bold text-amber-300">
                  {attempt.essayScore}
                </div>
                <div className="text-[11px] text-slate-500">
                  {attempt.status === "GRADED" ? "Allocated" : "Pending review"}
                </div>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="font-mono-tech text-[11px] text-slate-400 uppercase">
                  MCQ Accuracy
                </div>
                <div className="mt-1 font-mono-tech text-2xl font-bold text-lime-300">
                  {attempt.mcqTotalCount > 0
                    ? Math.round(
                        (attempt.mcqCorrectCount / attempt.mcqTotalCount) * 100
                      )
                    : 0}
                  %
                </div>
              </div>
            </div>
          </div>

          {/* MCQ Breakdown */}
          {mcqs.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
                <ListChecks className="h-5 w-5 text-[#00ff88]" />
                Section A — MCQ Breakdown
              </h2>
              <div className="space-y-4">
                {mcqs.map((q, idx) => {
                  const ans = answerByQ.get(q.id);
                  const isRight = ans?.isCorrect === true;
                  return (
                    <div key={q.id} className="hud-panel rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3">
                          <span className="mt-0.5 rounded-md bg-slate-800 px-2 py-0.5 font-mono-tech text-xs font-bold text-[#4dffab]">
                            Q{idx + 1}
                          </span>
                          <p className="whitespace-pre-line text-sm font-medium text-white">
                            {q.prompt}
                          </p>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-mono-tech text-xs font-bold ${
                            isRight
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-rose-500/15 text-rose-300"
                          }`}
                        >
                          {isRight ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {isRight ? `+${q.maxMarks}` : "0"} / {q.maxMarks}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {q.options.map((opt, oIdx) => {
                          const selected = ans?.selectedOption === oIdx;
                          const correct = q.correctOption === oIdx;
                          return (
                            <div
                              key={oIdx}
                              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
                                correct
                                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                                  : selected && !correct
                                  ? "border-rose-400/50 bg-rose-500/15 text-rose-200"
                                  : "border-slate-800 bg-slate-950/50 text-slate-400"
                              }`}
                            >
                              <span className="font-mono-tech font-bold">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              <span>{opt}</span>
                            </div>
                          );
                        })}
                      </div>

                      {q.markingHint && (
                        <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-xs text-slate-400">
                          <span className="font-mono-tech text-[#00ff88]">NOTE: </span>
                          {q.markingHint}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Essay Breakdown */}
          {essays.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-white">
                <FileImage className="h-5 w-5 text-emerald-400" />
                Section B — Essay Submissions & Allocated Marks
              </h2>
              <div className="space-y-4">
                {essays.map((q, idx) => {
                  const ans = answerByQ.get(q.id);
                  const graded =
                    ans?.allocatedMarks !== null &&
                    ans?.allocatedMarks !== undefined;
                  return (
                    <div key={q.id} className="hud-panel rounded-2xl p-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          <span className="mt-0.5 shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-xs font-bold text-emerald-300">
                            E{idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <RichQuestionContent content={q.prompt} />
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1 font-mono-tech text-xs font-bold ${
                            graded
                              ? "border border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                              : "border border-amber-400/40 bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {graded
                            ? `${ans.allocatedMarks} / ${q.maxMarks} PTS`
                            : `PENDING / ${q.maxMarks} PTS`}
                        </span>
                      </div>

                      {ans?.textNote && (
                        <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                          <div className="mb-1.5 font-mono-tech text-[10px] font-bold tracking-wider text-[#00ff88] uppercase">
                            Your Typed Answer
                          </div>
                          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                            {ans.textNote}
                          </p>
                        </div>
                      )}

                      {ans?.attachmentUrl ? (
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-[#00ff88]" />
                            <div>
                              <div className="text-xs font-semibold text-white">
                                {ans.attachmentName || "Uploaded Answer Sheet"}
                              </div>
                              <div className="font-mono-tech text-[10px] text-slate-400">
                                FORMAT: {ans.attachmentType || "FILE"}
                              </div>
                            </div>
                          </div>
                          <a
                            href={ans.attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#00ff88]/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-[#4dffab] hover:bg-emerald-500/20"
                          >
                            View Submission
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      ) : !ans?.textNote ? (
                        <div className="mt-3 text-xs text-slate-500">
                          No typed answer or file submitted for this essay question.
                        </div>
                      ) : null}

                      {ans?.adminFeedback && (
                        <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                          <span className="font-mono-tech font-bold uppercase text-emerald-300">
                            Examiner Feedback:{" "}
                          </span>
                          {ans.adminFeedback}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>
    );
  }

  // ======================================================
  // ACTIVE EXAM HUD VIEW
  // ======================================================
  const answeredMcqs = Object.keys(mcqAnswers).length;
  const uploadedEssays = Object.values(essayAnswers).filter(
    (e) => Boolean(e.attachmentUrl) || Boolean(e.textNote?.trim())
  ).length;

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      {/* Sticky Exam Telemetry Sub-bar */}
      <div className="sticky top-16 z-40 border-b border-emerald-500/15 bg-[#050d09]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="font-mono-tech text-[10px] tracking-widest text-[#00ff88] uppercase">
              {paper.subject} // ACTIVE SESSION
            </div>
            <h1 className="truncate font-display text-sm font-bold text-white sm:text-lg">
              {paper.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-3">
            {/* Section Switcher */}
            <div className="flex rounded-xl border border-slate-800 bg-slate-950/80 p-1">
              {mcqs.length > 0 && (
                <button
                  onClick={() => setActiveTab("MCQ")}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition sm:px-3 sm:text-xs ${
                    activeTab === "MCQ"
                      ? "bg-[#00ff88] text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <ListChecks className="h-3.5 w-3.5" />
                  MCQs ({answeredMcqs}/{mcqs.length})
                </button>
              )}
              {essays.length > 0 && (
                <button
                  onClick={() => setActiveTab("ESSAY")}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition sm:px-3 sm:text-xs ${
                    activeTab === "ESSAY"
                      ? "bg-emerald-400 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <FileImage className="h-3.5 w-3.5" />
                  Essays ({uploadedEssays}/{essays.length})
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {/* Live Timer */}
              <div
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono-tech text-xs font-bold sm:px-3.5 sm:py-2 sm:text-sm ${
                  secondsLeft < 300
                    ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                    : "border-[#00ff88]/35 bg-emerald-500/10 text-[#4dffab]"
                }`}
              >
                <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {formatTimer(secondsLeft)}
              </div>

              <button
                onClick={handleSubmitExam}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50 sm:px-4"
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left: Main Question Area */}
        <div className="lg:col-span-9">
          {error && (
            <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 text-rose-400" />
              {error}
            </div>
          )}

          {/* SECTION A: MCQ ARENA */}
          {activeTab === "MCQ" && (
            <div className="space-y-5">
              {mcqs.map((q, idx) => {
                const chosen = mcqAnswers[q.id];
                const isFlagged = Boolean(flagged[q.id]);
                return (
                  <div
                    key={q.id}
                    id={`q-${q.id}`}
                    className="hud-panel rounded-2xl p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#00ff88]/35 bg-emerald-500/10 font-mono-tech text-xs font-bold text-[#4dffab]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <p className="whitespace-pre-line text-base font-medium leading-relaxed text-white">
                          {q.prompt}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono-tech text-xs text-slate-400">
                          {q.maxMarks} PTS
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setFlagged((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          className={`rounded-lg border p-1.5 transition ${
                            isFlagged
                              ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                              : "border-slate-800 text-slate-500 hover:text-amber-300"
                          }`}
                          title="Flag for review"
                        >
                          <Flag className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {q.referenceImage && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-emerald-500/25 bg-slate-950/80 p-3">
                        <img
                          src={q.referenceImage}
                          alt={`Question ${idx + 1} diagram`}
                          className="mx-auto max-h-72 rounded-lg object-contain"
                        />
                        <div className="mt-2 flex justify-end">
                          <a
                            href={q.referenceImage}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#4dffab] hover:underline"
                          >
                            Open Diagram Fullscreen <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => {
                        const selected = chosen === oIdx;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setMcqAnswers((prev) => ({
                                ...prev,
                                [q.id]: oIdx,
                              }))
                            }
                            className={`group flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition ${
                              selected
                                ? "border-[#00ff88] bg-[#00ff88]/15 text-white shadow-[0_0_20px_-6px_rgba(0,255,136,0.5)]"
                                : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600 hover:bg-slate-900/70"
                            }`}
                          >
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-tech text-xs font-bold ${
                                selected
                                  ? "bg-[#00ff88] text-slate-950"
                                  : "bg-slate-800 text-slate-400 group-hover:text-white"
                              }`}
                            >
                              {String.fromCharCode(65 + oIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {essays.length > 0 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("ESSAY");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/25"
                  >
                    Proceed to Section B: Essay Uploads ({essays.length}) →
                  </button>
                </div>
              )}
            </div>
          )}

          {/* SECTION B: ESSAY WORKSPACE (IMAGE / PDF UPLOAD) */}
          {activeTab === "ESSAY" && (
            <div className="space-y-6">
              {essays.map((q, idx) => {
                const ans = essayAnswers[q.id] || {};
                const isUploading = uploadingId === q.id;
                return (
                  <div key={q.id} className="hud-panel rounded-2xl p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span className="mt-0.5 flex h-7 shrink-0 items-center justify-center rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2 font-mono-tech text-xs font-bold text-emerald-300">
                          ESSAY {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0 flex-1">
                          <RichQuestionContent content={q.prompt} />
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono-tech text-xs font-bold text-emerald-300">
                        MAX {q.maxMarks} PTS
                      </span>
                    </div>

                    {q.referenceImage && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-emerald-500/25 bg-slate-950/80 p-3">
                        <img
                          src={q.referenceImage}
                          alt={`Essay ${idx + 1} diagram`}
                          className="mx-auto max-h-80 rounded-lg object-contain"
                        />
                        <div className="mt-2 flex justify-end">
                          <a
                            href={q.referenceImage}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-[#4dffab] hover:underline"
                          >
                            Open Diagram Fullscreen <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Direct Typed Essay Answer Area */}
                    <div className="mt-5">
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="font-mono-tech text-xs font-semibold text-[#4dffab] uppercase">
                          Option 1 // Type Your Essay Answer Directly
                        </label>
                        <span className="font-mono-tech text-[10px] text-slate-400">
                          {(ans.textNote || "").trim()
                            ? `${(ans.textNote || "").trim().split(/\s+/).length} words`
                            : "0 words"}
                        </span>
                      </div>
                      <textarea
                        rows={6}
                        value={ans.textNote || ""}
                        onChange={(e) =>
                          setEssayAnswers((prev) => ({
                            ...prev,
                            [q.id]: {
                              ...prev[q.id],
                              textNote: e.target.value,
                            },
                          }))
                        }
                        placeholder="Type your complete essay answer here (Sinhala or English) — or upload a photo/PDF below, or do both..."
                        className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-sm leading-relaxed text-white placeholder-slate-500 outline-none transition focus:border-[#00ff88]"
                      />
                    </div>

                    {/* Image / PDF Upload Zone */}
                    <div className="mt-5">
                      <label className="mb-2 block font-mono-tech text-xs text-slate-400 uppercase">
                        Option 2 // Upload Handwritten Answer Sheet (Image: PNG/JPG/WebP or PDF)
                      </label>

                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-500/30 bg-slate-950/60 px-6 py-7 text-center transition hover:border-[#00ff88] hover:bg-emerald-500/5">
                        <Upload className="h-7 w-7 text-[#00ff88]" />
                        <span className="mt-2 text-sm font-semibold text-white">
                          {isUploading
                            ? "Uploading answer sheet..."
                            : ans.attachmentUrl
                            ? "Click to replace uploaded file"
                            : "Click or drop your handwritten Image / PDF answer (Optional if typed above)"}
                        </span>
                        <span className="mt-1 font-mono-tech text-[11px] text-slate-400">
                          Supports PNG, JPG, WebP, PDF (Max 15MB)
                        </span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleEssayUpload(q.id, file);
                          }}
                        />
                      </label>

                      {/* Uploaded File Preview */}
                      {ans.attachmentUrl && (
                        <div className="mt-4 overflow-hidden rounded-xl border border-emerald-400/35 bg-emerald-950/20 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                              <div>
                                <div className="text-xs font-bold text-emerald-200">
                                  {ans.attachmentName}
                                </div>
                                <div className="font-mono-tech text-[10px] text-emerald-400/80">
                                  ATTACHED ({ans.attachmentType})
                                </div>
                              </div>
                            </div>
                            <a
                              href={ans.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-mono-tech text-xs text-[#4dffab] hover:underline"
                            >
                              Open <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>

                          {ans.attachmentType === "IMAGE" && (
                            <img
                              src={ans.attachmentUrl}
                              alt="Uploaded essay preview"
                              className="mt-3 max-h-64 rounded-lg border border-slate-800 object-contain"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-end">
                <button
                  onClick={handleSubmitExam}
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50 glow-cyan"
                >
                  <Send className="h-4 w-4" />
                  {submitting
                    ? "Submitting Paper..."
                    : "Finalize & Submit Complete Paper"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Question Navigator Telemetry Sidebar */}
        <aside className="lg:col-span-3">
          <div className="hud-panel sticky top-36 rounded-2xl p-5">
            <div className="font-mono-tech text-xs font-bold tracking-wider text-[#00ff88] uppercase">
              // QUESTION MATRIX
            </div>

            {mcqs.length > 0 && (
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                  <span>Section A: MCQs</span>
                  <span className="font-mono-tech text-[#4dffab]">
                    {answeredMcqs}/{mcqs.length}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {mcqs.map((q, idx) => {
                    const isAns = mcqAnswers[q.id] !== undefined;
                    const isFlg = Boolean(flagged[q.id]);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setActiveTab("MCQ");
                          setTimeout(() => {
                            document
                              .getElementById(`q-${q.id}`)
                              ?.scrollIntoView({ behavior: "smooth", block: "center" });
                          }, 50);
                        }}
                        className={`flex h-9 items-center justify-center rounded-lg border font-mono-tech text-xs font-bold transition ${
                          isFlg
                            ? "border-amber-400/70 bg-amber-500/20 text-amber-200"
                            : isAns
                            ? "border-[#00ff88]/60 bg-emerald-500/20 text-emerald-200"
                            : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-600"
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {essays.length > 0 && (
              <div className="mt-5 border-t border-slate-800 pt-4">
                <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                  <span>Section B: Essays</span>
                  <span className="font-mono-tech text-emerald-300">
                    {uploadedEssays}/{essays.length}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {essays.map((q, idx) => {
                    const hasAns =
                      Boolean(essayAnswers[q.id]?.attachmentUrl) ||
                      Boolean(essayAnswers[q.id]?.textNote?.trim());
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setActiveTab("ESSAY")}
                        className={`flex h-9 items-center justify-center rounded-lg border font-mono-tech text-xs font-bold transition ${
                          hasAns
                            ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                            : "border-slate-800 bg-slate-950/70 text-slate-400 hover:border-slate-600"
                        }`}
                      >
                        E{idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-6 space-y-2 border-t border-slate-800 pt-4 font-mono-tech text-[10px] text-slate-400">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#00ff88]/50" />
                ANSWERED MCQ
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400/50" />
                UPLOADED ESSAY
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400/50" />
                FLAGGED FOR REVIEW
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
