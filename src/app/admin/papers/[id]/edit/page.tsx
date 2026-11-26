"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  Pencil,
  Upload,
  Plus,
  Trash2,
  ListChecks,
  FileImage,
  Save,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface EditableQuestion {
  id: string;
  isNew?: boolean;
  type: "MCQ" | "ESSAY";
  prompt: string;
  options: string[];
  correctOption: number;
  maxMarks: number;
  markingHint: string;
  referenceImage?: string;
}

export default function EditPaperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingQId, setUploadingQId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [savedToast, setSavedToast] = useState("");

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [status, setStatus] = useState<"PUBLISHED" | "DRAFT">("PUBLISHED");
  const [questions, setQuestions] = useState<EditableQuestion[]>([]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const meRes = await fetch("/api/auth/me");
        const meData = await meRes.json();
        if (!meData.user || meData.user.role !== "ADMIN") {
          router.push("/login");
          return;
        }

        const res = await fetch(`/api/papers/${id}`);
        const data = await res.json();
        if (!res.ok || !data.paper) {
          setError(data.error || "Paper not found.");
          return;
        }

        const p = data.paper;
        setTitle(p.title || "");
        setSubject(p.subject || "");
        setDescription(p.description || "");
        setDurationMinutes(p.durationMinutes || 60);
        setStatus(p.status === "DRAFT" ? "DRAFT" : "PUBLISHED");
        setQuestions(
          (p.questions || []).map(
            (q: {
              id: string;
              type: string;
              prompt: string;
              options?: string[];
              correctOption?: number | null;
              maxMarks: number;
              markingHint?: string | null;
              referenceImage?: string | null;
            }) => ({
              id: q.id,
              type: q.type === "ESSAY" ? "ESSAY" : "MCQ",
              prompt: q.prompt || "",
              options:
                q.type === "MCQ"
                  ? q.options && q.options.length > 0
                    ? q.options
                    : ["Option A", "Option B", "Option C", "Option D"]
                  : [],
              correctOption: typeof q.correctOption === "number" ? q.correctOption : 0,
              maxMarks: Number(q.maxMarks) || (q.type === "MCQ" ? 2 : 10),
              markingHint: q.markingHint || "",
              referenceImage: q.referenceImage || undefined,
            })
          )
        );
      } catch {
        setError("Failed to load paper for editing.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  function addQuestion(type: "MCQ" | "ESSAY") {
    setQuestions((prev) => [
      ...prev,
      {
        id: `new-${Date.now()}-${Math.random()}`,
        isNew: true,
        type,
        prompt: "",
        options: type === "MCQ" ? ["", "", "", ""] : [],
        correctOption: 0,
        maxMarks: type === "MCQ" ? 2 : 10,
        markingHint: "",
      },
    ]);
  }

  function updateQuestion(qid: string, patch: Partial<EditableQuestion>) {
    setQuestions((prev) =>
      prev.map((q) => (q.id === qid ? { ...q, ...patch } : q))
    );
  }

  function updateOption(qid: string, optIdx: number, val: string) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== qid) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = val;
        return { ...q, options: nextOpts };
      })
    );
  }

  function removeQuestion(qid: string) {
    if (!confirm("Remove this question from the paper?")) return;
    setQuestions((prev) => prev.filter((q) => q.id !== qid));
  }

  async function handleQuestionImageUpload(qid: string, file: File) {
    setUploadingQId(qid);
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
        setError(data.error || "Failed to upload question image.");
        return;
      }
      updateQuestion(qid, { referenceImage: data.url });
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploadingQId(null);
    }
  }

  async function handleSave() {
    if (!title.trim() || !subject.trim() || questions.length === 0) {
      setError("Title, Subject, and at least one question are required.");
      return;
    }
    setError("");
    setSavedToast("");
    setSaving(true);
    try {
      const res = await fetch(`/api/papers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subject,
          description,
          durationMinutes,
          status,
          questions: questions.map((q) => ({
            id: q.isNew ? undefined : q.id,
            type: q.type,
            prompt: q.prompt,
            options: q.options,
            correctOption: q.correctOption,
            maxMarks: q.maxMarks,
            markingHint: q.markingHint,
            referenceImage: q.referenceImage || null,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save changes.");
        return;
      }
      setSavedToast("Paper updated successfully! Changes are live.");
      router.refresh();
    } catch {
      setError("Network error while saving changes.");
    } finally {
      setSaving(false);
    }
  }

  const mcqCount = questions.filter((q) => q.type === "MCQ").length;
  const essayCount = questions.filter((q) => q.type === "ESSAY").length;
  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.maxMarks) || 0), 0);

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-slate-400 hover:text-[#4dffab]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              BACK TO ADMIN CORE
            </Link>
            <h1 className="mt-2 flex items-center gap-2.5 font-display text-2xl font-bold text-white sm:text-3xl">
              <Pencil className="h-6 w-6 text-[#00ff88]" />
              Edit Paper
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Update title, questions, MCQ answers, marks, or attach question images — existing student submissions are preserved.
            </p>
          </div>

          <button
            type="button"
            disabled={saving || loading}
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-[#33ff9f] disabled:opacity-50 glow-neon"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            {error}
          </div>
        )}

        {savedToast && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#00ff88]/40 bg-emerald-500/15 px-4 py-3 text-xs text-emerald-200">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#00ff88]" />
              {savedToast}
            </span>
            <Link
              href="/admin"
              className="font-mono-tech font-bold text-[#4dffab] hover:underline"
            >
              Back to Papers →
            </Link>
          </div>
        )}

        {loading ? (
          <div className="hud-panel rounded-2xl p-12 text-center font-mono-tech text-xs text-slate-400">
            LOADING PAPER EDITOR...
          </div>
        ) : (
          <section className="hud-panel rounded-2xl p-5 sm:p-8">
            {/* Header bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-500/15 pb-5">
              <div className="font-mono-tech text-xs text-slate-400">
                {mcqCount} MCQ • {essayCount} ESSAY • {totalMarks} TOTAL MARKS
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => addQuestion("MCQ")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#00ff88]/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-[#4dffab] hover:bg-emerald-500/20"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add MCQ
                </button>
                <button
                  type="button"
                  onClick={() => addQuestion("ESSAY")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/20"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Essay
                </button>
              </div>
            </div>

            {/* Metadata */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                  Paper Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                  Subject
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                  Duration (Min)
                </label>
                <input
                  type="number"
                  min={5}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 font-mono-tech text-sm text-white outline-none focus:border-[#00ff88]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value === "DRAFT" ? "DRAFT" : "PUBLISHED")
                  }
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2.5 font-mono-tech text-xs text-white outline-none focus:border-[#00ff88]"
                >
                  <option value="PUBLISHED">PUBLISHED</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </div>
              <div className="sm:col-span-12">
                <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
                />
              </div>
            </div>

            {/* Questions Editor */}
            <div className="mt-8 space-y-5">
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-emerald-500/25 bg-slate-950/70 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold ${
                        q.type === "MCQ"
                          ? "bg-emerald-500/15 text-[#4dffab]"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {q.type === "MCQ" ? (
                        <ListChecks className="h-3.5 w-3.5" />
                      ) : (
                        <FileImage className="h-3.5 w-3.5" />
                      )}
                      #{idx + 1} {q.type}
                    </span>

                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 font-mono-tech text-xs text-slate-400">
                        MARKS:
                        <input
                          type="number"
                          min={0.5}
                          step={0.5}
                          value={q.maxMarks}
                          onChange={(e) =>
                            updateQuestion(q.id, {
                              maxMarks: Number(e.target.value) || 1,
                            })
                          }
                          className="w-16 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-center font-mono-tech text-xs text-white"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => removeQuestion(q.id)}
                        className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:border-rose-500/50 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={q.type === "ESSAY" ? 6 : 2}
                    value={q.prompt}
                    onChange={(e) =>
                      updateQuestion(q.id, { prompt: e.target.value })
                    }
                    className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
                  />

                  {/* Question Image Attachment */}
                  <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-900/40 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] text-slate-400 uppercase">
                        Question Image / Diagram (Optional)
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#00ff88]/35 bg-emerald-500/10 px-3 py-1.5 font-mono-tech text-[11px] font-bold text-[#4dffab] hover:bg-emerald-500/20">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingQId === q.id
                            ? "Uploading..."
                            : q.referenceImage
                            ? "Replace Image"
                            : "Upload Image"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleQuestionImageUpload(q.id, file);
                            }}
                          />
                        </label>
                        {q.referenceImage && (
                          <button
                            type="button"
                            onClick={() =>
                              updateQuestion(q.id, { referenceImage: undefined })
                            }
                            className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 font-mono-tech text-[11px] text-rose-300"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    {q.referenceImage && (
                      <div className="mt-3 overflow-hidden rounded-lg border border-emerald-500/30 bg-slate-950 p-2">
                        <img
                          src={q.referenceImage}
                          alt={`Question ${idx + 1} visual`}
                          className="max-h-56 rounded object-contain"
                        />
                      </div>
                    )}
                  </div>

                  {/* MCQ Options */}
                  {q.type === "MCQ" && (
                    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                            q.correctOption === oIdx
                              ? "border-emerald-400/50 bg-emerald-500/10"
                              : "border-slate-800 bg-slate-900/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`correct-${q.id}`}
                            checked={q.correctOption === oIdx}
                            onChange={() =>
                              updateQuestion(q.id, { correctOption: oIdx })
                            }
                            className="accent-emerald-400"
                          />
                          <span className="font-mono-tech text-xs font-bold text-slate-400">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) =>
                              updateOption(q.id, oIdx, e.target.value)
                            }
                            className="w-full bg-transparent text-xs text-white outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Marking Hint */}
                  <input
                    type="text"
                    value={q.markingHint}
                    onChange={(e) =>
                      updateQuestion(q.id, { markingHint: e.target.value })
                    }
                    placeholder="Marking scheme hint (optional)..."
                    className="mt-3 w-full rounded-lg border border-slate-800/80 bg-slate-900/40 px-3 py-2 text-xs text-slate-300 placeholder-slate-500 outline-none focus:border-[#00ff88]/50"
                  />
                </div>
              ))}
            </div>

            {/* Bottom Save Bar */}
            <div className="mt-8 flex justify-end border-t border-slate-800 pt-6">
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-6 py-3 text-xs font-bold text-slate-950 transition hover:bg-[#33ff9f] disabled:opacity-50 glow-neon"
              >
                <Save className="h-4 w-4" />
                {saving ? "Saving Changes..." : "Save All Changes"}
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
