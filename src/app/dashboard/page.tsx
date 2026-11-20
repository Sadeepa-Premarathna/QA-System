import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Navbar from "@/components/Navbar";
import {
  Clock,
  FileText,
  CheckCircle2,
  Hourglass,
  ArrowRight,
  Trophy,
  Cpu,
  ListChecks,
  FileImage,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const [user, papers, allStudentAttempts] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, name: true, email: true, role: true, indexNumber: true },
    }),
    prisma.paper.findMany({
      where: session.role === "ADMIN" ? {} : { status: "PUBLISHED" },
      orderBy: { createdAt: "desc" },
      include: {
        questions: { select: { id: true, type: true, maxMarks: true } },
        attempts: {
          where: { userId: session.userId },
          orderBy: { submittedAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.attempt.findMany({
      where: { user: { role: "STUDENT" } },
      select: { userId: true, paperId: true, totalScore: true, status: true },
    }),
  ]);

  if (!user) redirect("/login");

  // Compute user's global rank
  const studentTotals = new Map<string, Map<string, number>>();
  for (const a of allStudentAttempts) {
    let map = studentTotals.get(a.userId);
    if (!map) {
      map = new Map();
      studentTotals.set(a.userId, map);
    }
    const prev = map.get(a.paperId) ?? -1;
    if (a.totalScore > prev) map.set(a.paperId, a.totalScore);
  }

  const rankedIds = Array.from(studentTotals.entries())
    .map(([uid, pMap]) => ({
      uid,
      total: Array.from(pMap.values()).reduce((s, v) => s + v, 0),
    }))
    .sort((a, b) => b.total - a.total);

  const myRankIndex = rankedIds.findIndex((r) => r.uid === user.id);
  const myRank = myRankIndex >= 0 ? myRankIndex + 1 : null;
  const myTotalScore =
    myRankIndex >= 0 ? Number(rankedIds[myRankIndex].total.toFixed(1)) : 0;

  const completedPapers = papers.filter((p) => p.attempts.length > 0).length;
  const pendingReviews = papers.filter(
    (p) => p.attempts[0] && p.attempts[0].status !== "GRADED"
  ).length;

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-emerald-500/15 pb-8 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono-tech text-xs tracking-[0.2em] text-[#00ff88] uppercase">
              // EXAM ARENA // {user.indexNumber || "OPERATOR"}
            </div>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              Welcome back, {user.name}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Select a technical paper below to attempt MCQs and upload your Essay answers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <ShieldCheck className="h-4 w-4" />
                Open Admin Core
              </Link>
            )}
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-2 rounded-xl border border-[#00ff88]/35 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/20"
            >
              <Trophy className="h-4 w-4 text-amber-400" />
              View Leaderboard
            </Link>
          </div>
        </div>

        {/* Telemetry Metrics */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
              Global Rank
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-amber-300">
              {myRank ? `#${myRank}` : "—"}
            </div>
            <div className="mt-1 text-xs text-slate-500">Live telemetry rank</div>
          </div>

          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
              Total Score
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-[#4dffab]">
              {myTotalScore}
            </div>
            <div className="mt-1 text-xs text-slate-500">MCQ + Allocated Essay</div>
          </div>

          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
              Papers Attempted
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-emerald-300">
              {completedPapers}
              <span className="text-base text-slate-500">/{papers.length}</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">Active modules</div>
          </div>

          <div className="hud-panel rounded-2xl p-5">
            <div className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
              Pending Essay Marks
            </div>
            <div className="mt-2 font-mono-tech text-3xl font-bold text-lime-300">
              {pendingReviews}
            </div>
            <div className="mt-1 text-xs text-slate-500">In Admin grading queue</div>
          </div>
        </div>

        {/* Papers Grid */}
        <div className="mt-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <Cpu className="h-5 w-5 text-[#00ff88]" />
              Available Exam Papers
            </h2>
            <span className="font-mono-tech text-xs text-slate-400">
              {papers.length} MODULE{papers.length !== 1 ? "S" : ""} LOADED
            </span>
          </div>

          {papers.length === 0 ? (
            <div className="hud-panel rounded-2xl p-12 text-center">
              <FileText className="mx-auto h-10 w-10 text-slate-600" />
              <h3 className="mt-3 font-display text-lg font-semibold text-white">
                No published papers yet
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Papers created in the Admin AI Paper Studio will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {papers.map((paper) => {
                const mcqCount = paper.questions.filter((q) => q.type === "MCQ").length;
                const essayCount = paper.questions.filter((q) => q.type === "ESSAY").length;
                const totalMarks = paper.questions.reduce((s, q) => s + q.maxMarks, 0);
                const attempt = paper.attempts[0];

                return (
                  <div
                    key={paper.id}
                    className="hud-panel hud-panel-hover flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md border border-[#00ff88]/30 bg-emerald-500/10 px-2.5 py-1 font-mono-tech text-[11px] font-semibold text-[#4dffab] uppercase">
                          {paper.subject}
                        </span>
                        {attempt ? (
                          attempt.status === "GRADED" ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              GRADED: {attempt.totalScore}/{attempt.maxPossibleScore}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/35 bg-amber-500/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-amber-300">
                              <Hourglass className="h-3.5 w-3.5" />
                              ESSAY PENDING ({attempt.mcqScore} MCQ PTS)
                            </span>
                          )
                        ) : (
                          <span className="font-mono-tech text-[11px] text-slate-400">
                            NOT ATTEMPTED
                          </span>
                        )}
                      </div>

                      <h3 className="mt-4 font-display text-xl font-bold text-white">
                        {paper.title}
                      </h3>
                      {paper.description && (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                          {paper.description}
                        </p>
                      )}

                      <div className="mt-5 grid grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <ListChecks className="h-3.5 w-3.5 text-[#00ff88]" />
                            MCQs
                          </div>
                          <div className="mt-1 font-mono-tech text-base font-bold text-white">
                            {mcqCount} Qs
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <FileImage className="h-3.5 w-3.5 text-emerald-400" />
                            Essays
                          </div>
                          <div className="mt-1 font-mono-tech text-base font-bold text-white">
                            {essayCount} Qs
                          </div>
                        </div>
                        <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                            <Clock className="h-3.5 w-3.5 text-amber-400" />
                            Duration
                          </div>
                          <div className="mt-1 font-mono-tech text-base font-bold text-white">
                            {paper.durationMinutes}m
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
                      <span className="font-mono-tech text-xs text-slate-400">
                        TOTAL MARKS:{" "}
                        <strong className="text-slate-200">{totalMarks}</strong>
                      </span>
                      <Link
                        href={`/papers/${paper.id}`}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                          attempt
                            ? "border border-[#00ff88]/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
                            : "bg-[#00ff88] text-slate-950 hover:bg-[#33ff9f]"
                        }`}
                      >
                        {attempt ? "View Results / Retry" : "Launch Exam HUD"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
