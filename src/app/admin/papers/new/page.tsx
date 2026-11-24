"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import {
  Sparkles,
  Upload,
  Plus,
  Trash2,
  ListChecks,
  FileImage,
  Save,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Cpu,
} from "lucide-react";

interface BuilderQuestion {
  id: string;
  type: "MCQ" | "ESSAY";
  prompt: string;
  options: string[];
  correctOption: number;
  maxMarks: number;
  markingHint: string;
  referenceImage?: string;
}

export default function AIPaperStudioPage() {
  const router = useRouter();

  // Screenshot Upload & AI Extraction State
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [sourceImages, setSourceImages] = useState<string[]>([]);
  const [subjectHint, setSubjectHint] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [addingDirect, setAddingDirect] = useState(false);
  const [extractionNote, setExtractionNote] = useState("");
  const [error, setError] = useState("");

  // Paper Builder State
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [questions, setQuestions] = useState<BuilderQuestion[]>([]);
  const [uploadingQId, setUploadingQId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleQuestionImageUpload(questionId: string, file: File) {
    setUploadingQId(questionId);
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
      updateQuestion(questionId, { referenceImage: data.url });
    } catch {
      setError("Network error while uploading question image.");
    } finally {
      setUploadingQId(null);
    }
  }

  function handleFileSelection(selected: FileList | null) {
    if (!selected) return;
    const arr = Array.from(selected);
    setFiles((prev) => [...prev, ...arr]);
    const urls = arr.map((f) => URL.createObjectURL(f));
    setPreviews((prev) => [...prev, ...urls]);
  }

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleRunExtraction() {
    if (files.length === 0) {
      setError("Please upload at least one paper screenshot first.");
      return;
    }
    setError("");
    setExtractionNote("");
    setExtracting(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));
      if (subjectHint) formData.append("subjectHint", subjectHint);

      const res = await fetch("/api/admin/extract", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.status === 403 || res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) {
        setError(data.error || "Extraction failed.");
        return;
      }

      setTitle(data.title || "Extracted Exam Paper");
      setSubject(data.subject || subjectHint || "Technical Subject");
      setDescription(data.description || "");
      setSourceImages(data.sourceImages || []);
      setExtractionNote(
        data.note ||
          `Extracted ${data.questions?.length || 0} questions using Gemini Vision AI.`
      );

      const mapped: BuilderQuestion[] = (data.questions || []).map(
        (
          q: {
            type: "MCQ" | "ESSAY";
            prompt: string;
            options?: string[];
            correctOption?: number;
            maxMarks?: number;
            markingHint?: string;
          },
          i: number
        ) => ({
          id: `q-${Date.now()}-${i}`,
          type: q.type === "ESSAY" ? "ESSAY" : "MCQ",
          prompt: q.prompt || "",
          options:
            q.type === "MCQ"
              ? q.options && q.options.length >= 2
                ? q.options
                : ["Option A", "Option B", "Option C", "Option D"]
              : [],
          correctOption: typeof q.correctOption === "number" ? q.correctOption : 0,
          maxMarks: Number(q.maxMarks) || (q.type === "MCQ" ? 2 : 10),
          markingHint: q.markingHint || "",
        })
      );
      setQuestions(mapped);
    } catch {
      setError("Network error during AI extraction.");
    } finally {
      setExtracting(false);
    }
  }

  async function handleAddScreenshotsDirectly(asType: "MCQ" | "ESSAY") {
    if (files.length === 0) {
      setError("Please upload at least one question image first.");
      return;
    }
    setError("");
    setExtractionNote("");
    setAddingDirect(true);
    try {
      const uploadedUrls: string[] = [];
      for (const f of files) {
        const formData = new FormData();
        formData.append("file", f);
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        if (res.status === 401 || res.status === 403) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || `Failed to upload ${f.name}`);
          setAddingDirect(false);
          return;
        }
        uploadedUrls.push(data.url);
      }

      if (!title.trim()) {
        setTitle(
          subjectHint.trim()
            ? `${subjectHint.trim()} — Model Paper`
            : "ICT Model Paper"
        );
      }
      if (!subject.trim()) {
        setSubject(subjectHint.trim() || "O/L ICT");
      }

      setSourceImages((prev) => [...prev, ...uploadedUrls]);

      const newQuestions: BuilderQuestion[] = uploadedUrls.map((url, idx) => ({
        id: `img-q-${Date.now()}-${idx}`,
        type: asType,
        prompt:
          asType === "MCQ"
            ? `Question ${questions.length + idx + 1} — Refer to the image below and select the correct answer.`
            : `Essay Question ${questions.length + idx + 1} — Refer to the image below and submit your answer.`,
        options:
          asType === "MCQ"
            ? ["Option 1", "Option 2", "Option 3", "Option 4"]
            : [],
        correctOption: 0,
        maxMarks: asType === "MCQ" ? 2 : 10,
        markingHint: "",
        referenceImage: url,
      }));

      setQuestions((prev) => [...prev, ...newQuestions]);
      setFiles([]);
      setPreviews([]);
      setExtractionNote(
        `Added ${newQuestions.length} ${asType} question(s) directly from your images! Pick the correct answers / marks below and publish.`
      );
    } catch {
      setError("Network error while uploading question images.");
    } finally {
      setAddingDirect(false);
    }
  }

  function addQuestion(type: "MCQ" | "ESSAY") {
    setQuestions((prev) => [
      ...prev,
      {
        id: `q-${Date.now()}-${Math.random()}`,
        type,
        prompt: "",
        options: type === "MCQ" ? ["", "", "", ""] : [],
        correctOption: 0,
        maxMarks: type === "MCQ" ? 2 : 10,
        markingHint: "",
      },
    ]);
  }

  function updateQuestion(id: string, patch: Partial<BuilderQuestion>) {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...patch } : q))
    );
  }

  function updateOption(id: string, optIdx: number, val: string) {
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== id) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = val;
        return { ...q, options: nextOpts };
      })
    );
  }

  function removeQuestion(id: string) {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  async function handlePublish(status: "PUBLISHED" | "DRAFT") {
    if (!title.trim() || !subject.trim() || questions.length === 0) {
      setError("Title, Subject, and at least one question are required.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subject,
          description,
          durationMinutes,
          status,
          sourceImages,
          questions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save paper.");
        setSaving(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while saving paper.");
      setSaving(false);
    }
  }

  const mcqCount = questions.filter((q) => q.type === "MCQ").length;
  const essayCount = questions.filter((q) => q.type === "ESSAY").length;
  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.maxMarks) || 0), 0);

  return (
    <div className="tech-grid-bg min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-slate-400 hover:text-[#4dffab]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              BACK TO ADMIN CORE
            </Link>
            <h1 className="mt-2 flex items-center gap-2.5 font-display text-3xl font-bold text-white">
              <Sparkles className="h-7 w-7 text-[#00ff88]" />
              AI Screenshot-to-Paper Studio
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Upload past-paper screenshots → AI separates MCQs & Essays automatically → Review, edit, and publish.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            {error}
          </div>
        )}

        {extractionNote && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#00ff88]/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00ff88]" />
            {extractionNote}
          </div>
        )}

        {/* STEP 1: SCREENSHOT UPLOAD & AI VISION EXTRACTION */}
        <section className="hud-panel rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold tracking-widest text-[#00ff88] uppercase">
            <Cpu className="h-4 w-4" />
            STEP 01 // UPLOAD PAPER SCREENSHOTS
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-emerald-500/35 bg-slate-950/60 px-6 py-8 text-center transition hover:border-[#00ff88] hover:bg-emerald-500/5">
                <Upload className="h-8 w-8 text-[#00ff88]" />
                <span className="mt-2 text-sm font-semibold text-white">
                  Drop paper screenshots here or click to browse
                </span>
                <span className="mt-1 font-mono-tech text-[11px] text-slate-400">
                  PNG, JPG, WebP — Supports Sinhala & English past papers
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileSelection(e.target.files)}
                />
              </label>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                  Subject Hint (Optional)
                </label>
                <input
                  type="text"
                  value={subjectHint}
                  onChange={(e) => setSubjectHint(e.target.value)}
                  placeholder="e.g. A/L ICT 2025"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-[#00ff88]"
                />
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleRunExtraction}
                  disabled={extracting || addingDirect || files.length === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00ff88] py-3 text-xs font-bold text-slate-950 transition hover:bg-[#33ff9f] disabled:opacity-50 glow-neon"
                >
                  <Sparkles className="h-4 w-4" />
                  {extracting
                    ? "Analyzing with AI..."
                    : `Extract with AI (${files.length})`}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddScreenshotsDirectly("MCQ")}
                    disabled={extracting || addingDirect || files.length === 0}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#00ff88]/40 bg-emerald-500/10 py-2.5 text-[11px] font-bold text-[#4dffab] transition hover:bg-emerald-500/20 disabled:opacity-40"
                    title="Add each uploaded image directly as an MCQ question without using AI"
                  >
                    <ListChecks className="h-3.5 w-3.5" />
                    {addingDirect ? "Adding..." : "As Image MCQs"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddScreenshotsDirectly("ESSAY")}
                    disabled={extracting || addingDirect || files.length === 0}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/10 py-2.5 text-[11px] font-bold text-amber-300 transition hover:bg-amber-500/20 disabled:opacity-40"
                    title="Add each uploaded image directly as an Essay question without using AI"
                  >
                    <FileImage className="h-3.5 w-3.5" />
                    {addingDirect ? "Adding..." : "As Image Essays"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Screenshot Thumbnails */}
          {previews.length > 0 && (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {previews.map((src, idx) => (
                <div
                  key={idx}
                  className="group relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
                >
                  <img
                    src={src}
                    alt={`Screenshot ${idx + 1}`}
                    className="h-28 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="absolute right-2 top-2 rounded-md bg-slate-950/80 p-1 text-rose-400 opacity-0 transition group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* STEP 2: PAPER METADATA & QUESTION BUILDER */}
        <section className="hud-panel mt-8 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-500/15 pb-5">
            <div>
              <div className="font-mono-tech text-xs font-bold tracking-widest text-emerald-400 uppercase">
                STEP 02 // PAPER STRUCTURE & REVIEW
              </div>
              <div className="mt-1 font-mono-tech text-xs text-slate-400">
                {mcqCount} MCQ • {essayCount} ESSAY • {totalMarks} TOTAL MARKS
              </div>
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-300 hover:bg-emerald-500/20"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Essay
              </button>
            </div>
          </div>

          {/* Paper Metadata Inputs */}
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-6">
              <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                Paper Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. A/L ICT 2025 Model Paper 01"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. A/L ICT"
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
            <div className="sm:col-span-12">
              <label className="mb-1.5 block font-mono-tech text-[11px] text-slate-400 uppercase">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short overview of topics covered in this paper..."
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
              />
            </div>
          </div>

          {/* Questions List */}
          <div className="mt-8 space-y-5">
            {questions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-800 py-12 text-center text-sm text-slate-500">
                Upload screenshots above to auto-generate questions, or click{" "}
                <strong className="text-slate-300">Add MCQ</strong> /{" "}
                <strong className="text-slate-300">Add Essay</strong> to build manually.
              </div>
            ) : (
              questions.map((q, idx) => (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-5 ${
                    q.type === "MCQ"
                      ? "border-emerald-500/25 bg-slate-950/70"
                      : "border-emerald-500/25 bg-slate-950/70"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold ${
                          q.type === "MCQ"
                            ? "bg-emerald-500/15 text-[#4dffab]"
                            : "bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {q.type === "MCQ" ? (
                          <ListChecks className="h-3.5 w-3.5" />
                        ) : (
                          <FileImage className="h-3.5 w-3.5" />
                        )}
                        #{idx + 1} {q.type}
                      </span>
                    </div>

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

                  {/* Question Prompt */}
                  <textarea
                    rows={q.type === "ESSAY" ? 3 : 2}
                    value={q.prompt}
                    onChange={(e) =>
                      updateQuestion(q.id, { prompt: e.target.value })
                    }
                    placeholder="Enter question text (Sinhala or English) — or attach a question image below..."
                    className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#00ff88]"
                  />

                  {/* Question Image Attachment (for diagrams / hard-to-OCR questions) */}
                  <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-900/40 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] text-slate-400 uppercase">
                        Question Image / Diagram (Optional — use if AI couldn&apos;t read a diagram or formula)
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#00ff88]/35 bg-emerald-500/10 px-3 py-1.5 font-mono-tech text-[11px] font-bold text-[#4dffab] transition hover:bg-emerald-500/20">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingQId === q.id
                            ? "Uploading..."
                            : q.referenceImage
                            ? "Replace Image"
                            : "Upload Question Image"}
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
                            className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 font-mono-tech text-[11px] text-rose-300 hover:bg-rose-500/20"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Quick pick from already-uploaded source paper screenshots */}
                    {sourceImages.length > 0 && !q.referenceImage && (
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span className="font-mono-tech text-[10px] text-slate-500">
                          OR ATTACH SOURCE SCREENSHOT:
                        </span>
                        {sourceImages.map((srcUrl, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() =>
                              updateQuestion(q.id, { referenceImage: srcUrl })
                            }
                            className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono-tech text-[10px] text-slate-300 hover:border-[#00ff88] hover:text-[#4dffab]"
                          >
                            Screenshot #{sIdx + 1}
                          </button>
                        ))}
                      </div>
                    )}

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

                  {/* MCQ Options Editor */}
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
                            title="Mark as correct option"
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
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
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
                    placeholder="Marking scheme hint / explanation (optional)..."
                    className="mt-3 w-full rounded-lg border border-slate-800/80 bg-slate-900/40 px-3 py-2 text-xs text-slate-300 placeholder-slate-500 outline-none focus:border-[#00ff88]/50"
                  />
                </div>
              ))
            )}
          </div>

          {/* Publish Bar */}
          {questions.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-6">
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePublish("DRAFT")}
                className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-xs font-bold text-slate-300 hover:border-slate-500 hover:text-white disabled:opacity-50"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handlePublish("PUBLISHED")}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-6 py-3 text-xs font-bold text-slate-950 transition hover:bg-emerald-300 disabled:opacity-50 glow-cyan"
              >
                <Save className="h-4 w-4" />
                {saving ? "Publishing..." : "Publish Paper to Exam Arena"}
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
