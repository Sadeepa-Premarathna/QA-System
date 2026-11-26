"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import RichQuestionContent from "@/components/RichQuestionContent";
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
  FolderOpen,
  User,
  Bell,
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
    referenceImage?: string | null;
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

interface StudentGroup {
  userId: string;
  name: string;
  indexNumber: string;
  mcqScore: number;
  essayScore: number;
  totalScore: number;
  pendingCount: number;
  gradedCount: number;
  answers: SubmissionItem[];
}

interface PaperGroup {
  paperId: string;
  title: string;
  subject: string;
  pendingCount: number;
  gradedCount: number;
  students: StudentGroup[];
}

export default function AdminGradingPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | "pending" | "graded">("all");
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [counts, setCounts] = useState({ pending: 0, graded: 0, all: 0 });

  // 3-Level selection: Paper -> Student -> Answer
  const [selectedPaperId, setSelectedPaperId] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);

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
      setSubmissions(data.submissions || []);
      setCounts(data.counts || { pending: 0, graded: 0, all: 0 });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSubmissions(filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  // Group submissions hierarchically: Paper -> Student -> Answers
  const paperGroups: PaperGroup[] = useMemo(() => {
    const pMap = new Map<
      string,
      {
        paperId: string;
        title: string;
        subject: string;
        pendingCount: number;
        gradedCount: number;
        studentMap: Map<string, StudentGroup>;
      }
    >();

    for (const sub of submissions) {
      const pId = sub.attempt.paper.id;
      let pGroup = pMap.get(pId);
      if (!pGroup) {
        pGroup = {
          paperId: pId,
          title: sub.attempt.paper.title,
          subject: sub.attempt.paper.subject,
          pendingCount: 0,
          gradedCount: 0,
          studentMap: new Map(),
        };
        pMap.set(pId, pGroup);
      }

      const isPending = sub.allocatedMarks === null;
      if (isPending) pGroup.pendingCount++;
      else pGroup.gradedCount++;

      const uId = sub.attempt.user.id;
      let sGroup = pGroup.studentMap.get(uId);
      if (!sGroup) {
        sGroup = {
          userId: uId,
          name: sub.attempt.user.name,
          indexNumber: sub.attempt.user.indexNumber || "Q-STU",
          mcqScore: sub.attempt.mcqScore,
          essayScore: sub.attempt.essayScore,
          totalScore: sub.attempt.totalScore,
          pendingCount: 0,
          gradedCount: 0,
          answers: [],
        };
        pGroup.studentMap.set(uId, sGroup);
      }

      if (isPending) sGroup.pendingCount++;
      else sGroup.gradedCount++;
      sGroup.answers.push(sub);
    }

    return Array.from(pMap.values()).map((pg) => {
      const students = Array.from(pg.studentMap.values()).map((sg) => ({
        ...sg,
        answers: [...sg.answers].sort(
          (a, b) => a.question.orderIndex - b.question.orderIndex
        ),
      }));
      students.sort((a, b) => b.pendingCount - a.pendingCount || a.name.localeCompare(b.name));
      return {
        paperId: pg.paperId,
        title: pg.title,
        subject: pg.subject,
        pendingCount: pg.pendingCount,
        gradedCount: pg.gradedCount,
        students,
      };
    });
  }, [submissions]);

  // Keep selections valid whenever paperGroups updates
  useEffect(() => {
    if (paperGroups.length === 0) {
      setSelectedPaperId(null);
      setSelectedStudentId(null);
      setSelectedAnswerId(null);
      return;
    }

    const activePaper =
      paperGroups.find((p) => p.paperId === selectedPaperId) || paperGroups[0];
    if (activePaper.paperId !== selectedPaperId) {
      setSelectedPaperId(activePaper.paperId);
    }

    const activeStudent =
      activePaper.students.find((s) => s.userId === selectedStudentId) ||
      activePaper.students[0];
    if (activeStudent && activeStudent.userId !== selectedStudentId) {
      setSelectedStudentId(activeStudent.userId);
    }

    const activeAnswer =
      activeStudent?.answers.find((a) => a.id === selectedAnswerId) ||
      activeStudent?.answers[0];
    if (activeAnswer) {
      setSelectedAnswerId(activeAnswer.id);
      setMarksInput(
        activeAnswer.allocatedMarks !== null
          ? String(activeAnswer.allocatedMarks)
          : ""
      );
      setFeedbackInput(activeAnswer.adminFeedback || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paperGroups]);

  const activePaper =
    paperGroups.find((p) => p.paperId === selectedPaperId) || null;
  const activeStudent =
    activePaper?.students.find((s) => s.userId === selectedStudentId) || null;
  const activeSub =
    activeStudent?.answers.find((a) => a.id === selectedAnswerId) || null;

  function handleSelectPaper(paper: PaperGroup) {
    setSelectedPaperId(paper.paperId);
    const firstStu = paper.students[0] || null;
    setSelectedStudentId(firstStu?.userId || null);
    const firstAns = firstStu?.answers[0] || null;
    setSelectedAnswerId(firstAns?.id || null);
    setMarksInput(
      firstAns && firstAns.allocatedMarks !== null
        ? String(firstAns.allocatedMarks)
        : ""
    );
    setFeedbackInput(firstAns?.adminFeedback || "");
    setError("");
    setToast("");
  }

  function handleSelectStudent(student: StudentGroup) {
    setSelectedStudentId(student.userId);
    const firstAns = student.answers[0] || null;
    setSelectedAnswerId(firstAns?.id || null);
    setMarksInput(
      firstAns && firstAns.allocatedMarks !== null
        ? String(firstAns.allocatedMarks)
        : ""
    );
    setFeedbackInput(firstAns?.adminFeedback || "");
    setError("");
    setToast("");
  }

  function handleSelectAnswer(ans: SubmissionItem) {
    setSelectedAnswerId(ans.id);
    setMarksInput(ans.allocatedMarks !== null ? String(ans.allocatedMarks) : "");
    setFeedbackInput(ans.adminFeedback || "");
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
        `Allocated ${marksInput}/${activeSub.question.maxMarks} marks to ${activeSub.attempt.user.name}. Notification sent & Leaderboard updated!`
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
              Essay Grading Console (By Paper &amp; Student)
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {(["all", "pending", "graded"] as const).map((tab) => (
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
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
            <span className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#00ff88]" />
              {toast}
            </span>
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-1 font-mono-tech font-bold text-[#4dffab] hover:underline"
            >
              <Trophy className="h-3.5 w-3.5" />
              View Leaderboard →
            </Link>
          </div>
        )}

        {loading ? (
          <div className="hud-panel rounded-2xl p-12 text-center font-mono-tech text-xs text-slate-400">
            LOADING ESSAY SUBMISSIONS BY PAPER...
          </div>
        ) : paperGroups.length === 0 ? (
          <div className="hud-panel rounded-2xl p-12 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#00ff88]" />
            <p className="mt-3 text-sm font-semibold text-white">
              No {filter === "all" ? "" : filter} essay submissions found.
            </p>
          </div>
        ) : (
          <>
            {/* ======================================================= */}
            {/* LEVEL 1: SELECT PAPER                                   */}
            {/* ======================================================= */}
            <div className="mb-6">
              <div className="mb-2.5 flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-widest text-[#00ff88] uppercase">
                <FolderOpen className="h-3.5 w-3.5" />
                STEP 01 // SELECT EXAM PAPER ({paperGroups.length})
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {paperGroups.map((paper) => {
                  const isSelected = paper.paperId === selectedPaperId;
                  return (
                    <button
                      key={paper.paperId}
                      type="button"
                      onClick={() => handleSelectPaper(paper)}
                      className={`rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? "border-[#00ff88] bg-[#00ff88]/12 shadow-[0_0_24px_-8px_rgba(0,255,136,0.45)]"
                          : "border-slate-800/90 bg-[#07110c]/85 hover:border-emerald-500/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#4dffab] uppercase">
                          {paper.subject}
                        </span>
                        <div className="flex items-center gap-1.5 font-mono-tech text-[10px]">
                          {paper.pendingCount > 0 && (
                            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-bold text-amber-300">
                              {paper.pendingCount} PENDING
                            </span>
                          )}
                          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-slate-300">
                            {paper.students.length} STU
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 line-clamp-1 font-display text-sm font-bold text-white">
                        {paper.title}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ======================================================= */}
            {/* LEVEL 2 (LEFT: STUDENTS) & LEVEL 3 (RIGHT: ANSWERS)     */}
            {/* ======================================================= */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* LEVEL 2: STUDENTS IN SELECTED PAPER */}
              <div className="lg:col-span-4">
                <div className="mb-2.5 flex items-center gap-2 font-mono-tech text-[11px] font-bold tracking-widest text-[#4dffab] uppercase">
                  <User className="h-3.5 w-3.5" />
                  STEP 02 // STUDENTS ({activePaper?.students.length || 0})
                </div>

                <div className="space-y-2.5">
                  {activePaper?.students.map((stu) => {
                    const isSelected = stu.userId === selectedStudentId;
                    return (
                      <button
                        key={stu.userId}
                        type="button"
                        onClick={() => handleSelectStudent(stu)}
                        className={`w-full rounded-2xl border p-4 text-left transition ${
                          isSelected
                            ? "border-[#00ff88] bg-[#00ff88]/12 shadow-[0_0_20px_-8px_rgba(0,255,136,0.45)]"
                            : "border-slate-800/90 bg-[#07110c]/85 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white">
                            {stu.name}
                          </span>
                          {stu.pendingCount > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-amber-300">
                              <Hourglass className="h-3 w-3" />
                              {stu.pendingCount} PENDING
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#4dffab]">
                              <CheckCircle2 className="h-3 w-3" />
                              ALL GRADED
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex items-center justify-between font-mono-tech text-[11px] text-slate-400">
                          <span className="text-[#00ff88]">{stu.indexNumber}</span>
                          <span>
                            {stu.answers.length} Essay
                            {stu.answers.length !== 1 ? "s" : ""} • Total:{" "}
                            <strong className="text-white">{stu.totalScore}</strong>
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* LEVEL 3: SELECTED STUDENT'S ESSAY ANSWERS & MARKS GRADER */}
              <div className="lg:col-span-8">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="font-mono-tech text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                    STEP 03 // {activeStudent?.name.toUpperCase()}&apos;S ESSAY ANSWERS
                  </span>
                  {activeStudent && (
                    <span className="font-mono-tech text-[11px] text-slate-400">
                      MCQ: <strong className="text-white">{activeStudent.mcqScore}</strong> • ESSAY:{" "}
                      <strong className="text-[#4dffab]">{activeStudent.essayScore}</strong>
                    </span>
                  )}
                </div>

                {/* Essay Question Switcher Tabs for this Student */}
                {activeStudent && activeStudent.answers.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {activeStudent.answers.map((ans, idx) => {
                      const active = ans.id === selectedAnswerId;
                      const graded = ans.allocatedMarks !== null;
                      return (
                        <button
                          key={ans.id}
                          type="button"
                          onClick={() => handleSelectAnswer(ans)}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono-tech text-xs font-bold transition ${
                            active
                              ? "border-[#00ff88] bg-[#00ff88]/20 text-white"
                              : "border-slate-800 bg-[#07110c] text-slate-400 hover:border-slate-600 hover:text-white"
                          }`}
                        >
                          <span>Essay #{idx + 1}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] ${
                              graded
                                ? "bg-emerald-500/20 text-[#4dffab]"
                                : "bg-amber-500/20 text-amber-300"
                            }`}
                          >
                            {graded
                              ? `${ans.allocatedMarks}/${ans.question.maxMarks}`
                              : "PENDING"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {!activeSub ? (
                  <div className="hud-panel flex h-80 items-center justify-center rounded-2xl p-8 text-sm text-slate-500">
                    Select a paper and student to inspect their essay answers.
                  </div>
                ) : (
                  <div className="hud-panel rounded-2xl p-6">
                    {/* Question Context */}
                    <div className="border-b border-slate-800 pb-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-tech text-xs text-[#00ff88] uppercase">
                          QUESTION #{activeSub.question.orderIndex} • MAX {activeSub.question.maxMarks} MARKS
                        </span>
                        <span className="font-mono-tech text-xs text-slate-400">
                          {activeSub.attempt.user.name} ({activeSub.attempt.user.indexNumber})
                        </span>
                      </div>
                      <div className="mt-3">
                        <RichQuestionContent content={activeSub.question.prompt} />
                      </div>
                      {activeSub.question.referenceImage && (
                        <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950 p-2">
                          <img
                            src={activeSub.question.referenceImage}
                            alt="Question reference diagram"
                            className="max-h-48 rounded object-contain"
                          />
                        </div>
                      )}
                      {activeSub.question.markingHint && (
                        <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-950/25 px-3.5 py-2.5 text-xs text-emerald-200">
                          <span className="font-mono-tech font-bold uppercase text-[#00ff88]">
                            Marking Scheme:{" "}
                          </span>
                          {activeSub.question.markingHint}
                        </div>
                      )}
                    </div>

                    {/* Student Typed Essay Answer */}
                    {activeSub.textNote && (
                      <div className="mt-5 rounded-xl border border-[#00ff88]/30 bg-slate-950/85 p-4">
                        <div className="mb-2 font-mono-tech text-xs font-bold text-[#00ff88] uppercase">
                          Student Typed Answer
                        </div>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-100">
                          {activeSub.textNote}
                        </p>
                      </div>
                    )}

                    {/* Uploaded Image or PDF Viewer */}
                    <div className="mt-5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-mono-tech text-xs text-slate-400 uppercase">
                          Student Uploaded File ({activeSub.attachmentType || "NONE"})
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
                              className="h-[300px] w-full sm:h-[420px]"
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
                      ) : !activeSub.textNote ? (
                        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-6 text-xs text-slate-400">
                          <FileText className="h-5 w-5 text-slate-600" />
                          Student did not type an answer or attach an image/PDF for this question.
                        </div>
                      ) : (
                        <div className="rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
                          No separate Image/PDF file attached (student submitted a typed answer above).
                        </div>
                      )}
                    </div>

                    {/* Marks Allocation Form */}
                    <form
                      onSubmit={handleAllocateMarks}
                      className="mt-6 rounded-2xl border border-amber-400/30 bg-amber-950/10 p-5"
                    >
                      <div className="font-mono-tech text-xs font-bold text-amber-300 uppercase">
                        // ALLOCATE MARKS &amp; NOTIFY STUDENT (MAX {activeSub.question.maxMarks} PTS)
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
                            Examiner Feedback (Sent in Notification)
                          </label>
                          <textarea
                            rows={3}
                            value={feedbackInput}
                            onChange={(e) => setFeedbackInput(e.target.value)}
                            placeholder="Great diagram! Clean K-Map derivation..."
                            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
                          />
                        </div>
                      </div>

                      <div className="mt-4 flex justify-end">
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-[#33ff9f] disabled:opacity-50 glow-neon"
                        >
                          <Save className="h-4 w-4" />
                          {saving
                            ? "Saving & Notifying..."
                            : "Save Marks & Notify Student"}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
