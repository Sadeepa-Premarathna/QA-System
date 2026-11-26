import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { ensureOfficialPapers } from "@/lib/ensureOfficialPapers";
import { SRI_LANKAN_LEADERBOARD_ENTRIES } from "@/lib/leaderboardBase";
import Navbar from "@/components/Navbar";
import MissionStartIntro from "@/components/MissionStartIntro";
import BackgroundVideo from "@/components/BackgroundVideo";
import SeminarAdSection from "@/components/SeminarAdSection";
import {
  ArrowRight,
  Trophy,
  ListChecks,
  FileImage,
  Terminal,
  Zap,
  Award,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getSession();

  // Admin goes straight to private Admin workspace
  if (session?.role === "ADMIN") {
    redirect("/admin");
  }

  // Unauthenticated visitor starts at the Gaming "START MISSION" Supercar Intro
  if (!session) {
    return <MissionStartIntro />;
  }

  // Logged-in Student sees the full Neon-Green Technical Video Home Page
  await ensureOfficialPapers();
  const [paperCount, studentCount, attemptCount, topAttempts] = await Promise.all([
    prisma.paper.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.attempt.count(),
    prisma.attempt.findMany({
      where: { user: { role: "STUDENT" } },
      include: {
        user: { select: { id: true, name: true, indexNumber: true } },
      },
    }),
  ]);

  const studentTotals = new Map<
    string,
    {
      name: string;
      indexNumber: string;
      bestByPaper: Map<string, number>;
    }
  >();

  for (const a of topAttempts) {
    let entry = studentTotals.get(a.userId);
    if (!entry) {
      entry = {
        name: a.user.name,
        indexNumber: a.user.indexNumber || "Q-STU",
        bestByPaper: new Map(),
      };
      studentTotals.set(a.userId, entry);
    }
    const prev = entry.bestByPaper.get(a.paperId) ?? -1;
    if (a.totalScore > prev) {
      entry.bestByPaper.set(a.paperId, a.totalScore);
    }
  }

  const realTopEntries = Array.from(studentTotals.values()).map((s) => ({
    name: s.name,
    indexNumber: s.indexNumber,
    papers: s.bestByPaper.size,
    totalScore: Number(
      Array.from(s.bestByPaper.values())
        .reduce((acc, v) => acc + v, 0)
        .toFixed(1)
    ),
  }));

  const realNameSet = new Set(realTopEntries.map((r) => r.name.toLowerCase()));
  const top5 = [
    ...realTopEntries,
    ...SRI_LANKAN_LEADERBOARD_ENTRIES.filter(
      (b) => !realNameSet.has(b.name.toLowerCase())
    ).map((b) => ({
      name: b.name,
      indexNumber: b.indexNumber,
      papers: b.papersCompleted,
      totalScore: b.totalScore,
    })),
  ]
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      {/* HERO SECTION WITH TECHNICAL VIDEO BACKGROUND */}
      <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden border-b border-emerald-500/15">
        <BackgroundVideo className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55" />

        <div className="absolute inset-0 bg-gradient-to-b from-[#030705]/70 via-[#030705]/55 to-[#030705]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#030705]/92 via-[#030705]/45 to-[#030705]/85" />
        <div className="scanline-overlay pointer-events-none absolute inset-0 opacity-30" />
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#00ff88]/30 bg-emerald-950/50 px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#00ff88] animate-pulse-dot" />
              <span className="font-mono-tech text-xs tracking-widest text-[#4dffab] uppercase">
                WELCOME, {session.name} // PLAYER ONLINE
              </span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-6xl">
              Master Technical Papers.{" "}
              <span className="bg-gradient-to-r from-[#00ff88] via-emerald-300 to-lime-300 bg-clip-text text-transparent">
                Dominate the Leaderboard.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Jump into timed{" "}
              <span className="font-semibold text-[#4dffab]">MCQ arenas</span>{" "}
              with instant auto-grading, upload handwritten{" "}
              <span className="font-mono-tech text-sm text-white">
                Image / PDF
              </span>{" "}
              essay sheets, and climb the live rankings as your scores update.
            </p>

            {/* Student Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/dashboard"
                className="group inline-flex items-center gap-2.5 rounded-xl bg-[#00ff88] px-6 py-3.5 text-sm font-bold tracking-wide text-slate-950 transition hover:bg-[#33ff9f] glow-neon"
              >
                Enter Exam Arena
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-2.5 rounded-xl border border-[#00ff88]/35 bg-[#07110c]/80 px-6 py-3.5 text-sm font-semibold text-emerald-200 backdrop-blur-md transition hover:border-[#33ff9f] hover:bg-emerald-500/15"
              >
                <Trophy className="h-4 w-4 text-amber-400" />
                Live Leaderboard
              </Link>
            </div>

            {/* Live Telemetry Counters */}
            <div className="mt-12 grid max-w-xl grid-cols-3 gap-4">
              <div className="hud-panel rounded-xl p-4">
                <div className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                  Active Papers
                </div>
                <div className="mt-1 font-mono-tech text-2xl font-bold text-[#4dffab]">
                  {String(paperCount).padStart(2, "0")}
                </div>
              </div>
              <div className="hud-panel rounded-xl p-4">
                <div className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                  Players
                </div>
                <div className="mt-1 font-mono-tech text-2xl font-bold text-emerald-300">
                  {String(studentCount).padStart(2, "0")}
                </div>
              </div>
              <div className="hud-panel rounded-xl p-4">
                <div className="font-mono-tech text-[11px] uppercase tracking-wider text-slate-400">
                  Submissions
                </div>
                <div className="mt-1 font-mono-tech text-2xl font-bold text-amber-300">
                  {String(attemptCount).padStart(2, "0")}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Top 5 Leaderboard Preview */}
          <div className="lg:col-span-5">
            <div className="hud-panel relative overflow-hidden rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between border-b border-emerald-500/15 pb-4">
                <div className="flex items-center gap-2.5">
                  <Terminal className="h-4 w-4 text-[#00ff88]" />
                  <span className="font-mono-tech text-xs font-semibold tracking-widest text-[#4dffab] uppercase">
                    LIVE TELEMETRY // TOP 5
                  </span>
                </div>
                <Link
                  href="/leaderboard"
                  className="font-mono-tech text-[11px] text-slate-400 transition hover:text-[#4dffab]"
                >
                  VIEW ALL →
                </Link>
              </div>

              <div className="space-y-2.5">
                {top5.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400">
                    No submissions yet. Be the first on the board!
                  </p>
                ) : (
                  top5.map((student, idx) => (
                    <div
                      key={student.indexNumber}
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-3 transition ${
                        idx === 0
                          ? "border-amber-400/40 bg-amber-500/10"
                          : idx === 1
                          ? "border-[#00ff88]/30 bg-emerald-500/8"
                          : idx === 2
                          ? "border-emerald-400/25 bg-emerald-500/5"
                          : "border-slate-800/90 bg-slate-900/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-lg font-mono-tech text-xs font-bold ${
                            idx === 0
                              ? "bg-amber-400 text-slate-950"
                              : idx === 1
                              ? "bg-[#00ff88] text-slate-950"
                              : idx === 2
                              ? "bg-emerald-400 text-slate-950"
                              : "bg-slate-800 text-slate-300"
                          }`}
                        >
                          #{idx + 1}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-white">
                            {student.name}
                          </div>
                          <div className="font-mono-tech text-[11px] text-slate-400">
                            {student.indexNumber} • {student.papers} Paper
                            {student.papers !== 1 ? "s" : ""}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono-tech text-base font-bold text-[#4dffab]">
                          {student.totalScore}
                        </div>
                        <div className="font-mono-tech text-[10px] text-slate-400 uppercase">
                          PTS
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5">
                <span className="font-mono-tech text-[11px] text-slate-400">
                  RANKING SYNC
                </span>
                <span className="flex items-center gap-1.5 font-mono-tech text-[11px] text-emerald-400">
                  <Zap className="h-3.5 w-3.5" />
                  REAL-TIME MCQ + ESSAY
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED SEMINAR AD BANNER + AUTO-POPUP ON EVERY STUDENT LOGIN */}
      <SeminarAdSection />

      {/* STUDENT MISSION CARDS SECTION */}
      <section className="tech-grid-bg relative py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="hud-panel hud-panel-hover rounded-2xl p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#00ff88]/35 bg-emerald-500/10 text-[#4dffab]">
                <ListChecks className="h-6 w-6" />
              </div>
              <div className="font-mono-tech text-[11px] text-[#00ff88] uppercase">
                MODE 01 // MCQ ARENA
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                Timed Interactive MCQs
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Attempt structured technical MCQs with a live countdown timer,
                question navigator matrix, and instant auto-graded breakdowns.
              </p>
            </div>

            <div className="hud-panel hud-panel-hover rounded-2xl p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-400/35 bg-emerald-500/10 text-emerald-300">
                <FileImage className="h-6 w-6" />
              </div>
              <div className="font-mono-tech text-[11px] text-emerald-400 uppercase">
                MODE 02 // ESSAY WORKSPACE
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                Image &amp; PDF Essay Uploads
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Solve circuits, K-Maps, ER diagrams, or full essays on paper and
                upload your answer sheets directly as Images or PDFs.
              </p>
            </div>

            <div className="hud-panel hud-panel-hover rounded-2xl p-6">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/10 text-amber-300">
                <Award className="h-6 w-6" />
              </div>
              <div className="font-mono-tech text-[11px] text-amber-400 uppercase">
                MODE 03 // LIVE RANKINGS
              </div>
              <h3 className="mt-1 font-display text-xl font-bold text-white">
                Feedback &amp; Leaderboard
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Receive verified examiner marks and feedback on your essays, and
                watch your combined score climb the Global Leaderboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-emerald-500/10 bg-[#020503] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="font-mono-tech text-xs text-slate-500">
            ICT EZY // TECHNICAL LMS &amp; TELEMETRY ASSESSMENT PLATFORM
          </div>
          <div className="flex items-center gap-6 font-mono-tech text-xs text-slate-500">
            <Link href="/dashboard" className="hover:text-[#00ff88]">
              EXAM ARENA
            </Link>
            <Link href="/leaderboard" className="hover:text-[#00ff88]">
              LEADERBOARD
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
