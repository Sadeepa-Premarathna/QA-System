import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import {
  Award,
  CheckCircle2,
  Hourglass,
  ArrowRight,
  ListChecks,
  FileImage,
  MessageSquare,
  Trophy,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StudentMarksPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "ADMIN") redirect("/admin");

  const attempts = await prisma.attempt.findMany({
    where: { userId: session.userId },
    orderBy: { submittedAt: "desc" },
    include: {
      paper: {
        select: {
          id: true,
          title: true,
          subject: true,
        },
      },
      answers: {
        include: {
          question: {
            select: {
              id: true,
              orderIndex: true,
              type: true,
              prompt: true,
              maxMarks: true,
            },
          },
        },
        orderBy: {
          question: { orderIndex: "asc" },
        },
      },
    },
  });

  // Compute summary stats using latest/best attempts
  const totalMcq = Number(
    attempts.reduce((sum, a) => sum + a.mcqScore, 0).toFixed(1)
  );
  const totalEssay = Number(
    attempts.reduce((sum, a) => sum + a.essayScore, 0).toFixed(1)
  );
  const totalOverall = Number((totalMcq + totalEssay).toFixed(1));
  const gradedCount = attempts.filter((a) => a.status === "GRADED").length;
  const pendingCount = attempts.filter((a) => a.status !== "GRADED").length;

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/15 pb-8 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 font-mono-tech text-xs tracking-[0.2em] text-[#00ff88] uppercase">
              <Award className="h-4 w-4" />
              STUDENT RESULTS &amp; MARKS SHEET
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              My Marks &amp; Feedback
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Track your auto-graded MCQ scores, released Essay marks, and examiner feedback across every paper.
            </p>
          </div>
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-2 rounded-xl border border-[#00ff88]/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/20"
          >
            <Trophy className="h-4 w-4 text-amber-400" />
            View Live Leaderboard
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase text-slate-400">
              Combined Marks
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-[#00ff88]">
              {totalOverall}
            </div>
            <div className="mt-1 text-xs text-slate-500">All attempts total</div>
          </div>

          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase text-slate-400">
              MCQ Marks
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-lime-300">
              {totalMcq}
            </div>
            <div className="mt-1 text-xs text-slate-500">Auto-graded</div>
          </div>

          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase text-slate-400">
              Essay Marks
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-emerald-300">
              {totalEssay}
            </div>
            <div className="mt-1 text-xs text-slate-500">Examiner verified</div>
          </div>

          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase text-slate-400">
              Status
            </div>
            <div className="mt-2 font-mono-tech text-2xl font-bold text-white">
              {gradedCount}{" "}
              <span className="text-xs font-normal text-[#4dffab]">Graded</span>
              {pendingCount > 0 && (
                <span className="ml-2 text-xs font-normal text-amber-300">
                  • {pendingCount} Pending
                </span>
              )}
            </div>
            <div className="mt-1 text-xs text-slate-500">Submitted papers</div>
          </div>
        </div>

        {/* Per-Paper Marks Breakdown */}
        <div className="mt-10 space-y-6">
          {attempts.length === 0 ? (
            <div className="hud-panel rounded-2xl p-12 text-center">
              <Award className="mx-auto h-10 w-10 text-slate-600" />
              <h2 className="mt-3 font-display text-lg font-bold text-white">
                No marks recorded yet
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Complete a paper in the Exam Arena to see your MCQ &amp; Essay marks here.
              </p>
              <Link
                href="/dashboard"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-5 py-2.5 text-xs font-bold text-slate-950"
              >
                Go to Exam Arena <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            attempts.map((attempt) => {
              const essayAnswers = attempt.answers.filter(
                (a) => a.question.type === "ESSAY"
              );
              const essayMax = essayAnswers.reduce(
                (s, a) => s + a.question.maxMarks,
                0
              );
              const mcqMax = Number(
                (attempt.maxPossibleScore - essayMax).toFixed(1)
              );
              const pct =
                attempt.maxPossibleScore > 0
                  ? Math.round(
                      (attempt.totalScore / attempt.maxPossibleScore) * 100
                    )
                  : 0;

              return (
                <div key={attempt.id} className="hud-panel rounded-2xl p-6">
                  {/* Top Paper Header */}
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-500/15 pb-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-emerald-500/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#4dffab] uppercase">
                          {attempt.paper.subject}
                        </span>
                        {attempt.submittedAt && (
                          <span className="font-mono-tech text-[11px] text-slate-500">
                            Submitted{" "}
                            {new Date(attempt.submittedAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 font-display text-xl font-bold text-white">
                        {attempt.paper.title}
                      </h2>
                    </div>

                    <div className="flex items-center gap-3">
                      {attempt.status === "GRADED" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1 font-mono-tech text-xs font-bold text-[#4dffab]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          GRADED ({pct}%)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/15 px-3.5 py-1 font-mono-tech text-xs font-bold text-amber-300">
                          <Hourglass className="h-3.5 w-3.5" />
                          ESSAY REVIEW PENDING
                        </span>
                      )}
                      <Link
                        href={`/papers/${attempt.paper.id}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900/70 px-3 py-1.5 font-mono-tech text-xs text-slate-200 hover:border-[#00ff88] hover:text-[#4dffab]"
                      >
                        Full Review <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Score Breakdown Bar */}
                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-slate-400 uppercase">
                        <ListChecks className="h-3.5 w-3.5 text-[#00ff88]" />
                        MCQ Score
                      </div>
                      <div className="mt-1 font-mono-tech text-xl font-bold text-white">
                        {attempt.mcqScore}
                        <span className="text-xs text-slate-500">/{mcqMax}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {attempt.mcqCorrectCount}/{attempt.mcqTotalCount} correct
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                      <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-slate-400 uppercase">
                        <FileImage className="h-3.5 w-3.5 text-emerald-400" />
                        Essay Score
                      </div>
                      <div className="mt-1 font-mono-tech text-xl font-bold text-[#4dffab]">
                        {attempt.essayScore}
                        <span className="text-xs text-slate-500">/{essayMax}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {essayAnswers.filter((e) => e.allocatedMarks !== null).length}/
                        {essayAnswers.length} essays marked
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#00ff88]/30 bg-[#00ff88]/10 p-4">
                      <div className="font-mono-tech text-[11px] text-[#4dffab] uppercase">
                        Total Score
                      </div>
                      <div className="mt-1 font-mono-tech text-2xl font-bold text-white">
                        {attempt.totalScore}
                        <span className="text-sm text-slate-400">
                          /{attempt.maxPossibleScore}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                        <div
                          className="h-full rounded-full bg-[#00ff88]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Per-Essay Marks & Feedback */}
                  {essayAnswers.length > 0 && (
                    <div className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4">
                      <div className="font-mono-tech text-[10px] tracking-widest text-slate-400 uppercase">
                        ESSAY BREAKDOWN &amp; EXAMINER FEEDBACK
                      </div>
                      {essayAnswers.map((ans, idx) => {
                        const graded = ans.allocatedMarks !== null;
                        return (
                          <div
                            key={ans.id}
                            className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3.5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <p className="line-clamp-2 text-xs text-slate-200">
                                <span className="mr-2 font-mono-tech font-bold text-[#00ff88]">
                                  Essay {idx + 1}:
                                </span>
                                {ans.question.prompt}
                              </p>
                              <span
                                className={`shrink-0 rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold ${
                                  graded
                                    ? "bg-emerald-500/15 text-[#4dffab]"
                                    : "bg-amber-500/15 text-amber-300"
                                }`}
                              >
                                {graded
                                  ? `${ans.allocatedMarks} / ${ans.question.maxMarks}`
                                  : `Pending / ${ans.question.maxMarks}`}
                              </span>
                            </div>

                            {ans.adminFeedback && (
                              <div className="mt-2 flex items-start gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                                <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00ff88]" />
                                <span>{ans.adminFeedback}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
