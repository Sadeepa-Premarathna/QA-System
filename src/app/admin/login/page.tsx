"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { ShieldCheck, Lock, AlertCircle, ArrowRight, Terminal } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, portal: "ADMIN" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Administrator authentication failed.");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  function fillDemoAdmin() {
    setEmail("admin@qengine.lk");
    setPassword("admin123");
  }

  return (
    <div className="relative min-h-screen bg-[#030705] text-slate-100">
      <Navbar />

      <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#030705]/85 backdrop-blur-[3px]" />
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-70" />

        <div className="hud-panel relative z-10 w-full max-w-md rounded-2xl border-[#00ff88]/30 p-8">
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#00ff88]/35 bg-emerald-950/60 px-3 py-1 font-mono-tech text-[10px] tracking-[0.2em] text-[#00ff88] uppercase">
              <Lock className="h-3 w-3" />
              RESTRICTED // ADMIN CORE
            </div>
            <h1 className="mt-3 flex items-center gap-2.5 font-display text-2xl font-bold text-white">
              <ShieldCheck className="h-6 w-6 text-[#00ff88]" />
              Administrator Sign In
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Authorized staff only. Access AI Paper Studio, Essay Grading Console, and Paper Operations.
            </p>
          </div>

          <button
            type="button"
            onClick={fillDemoAdmin}
            className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2.5 font-mono-tech text-xs font-semibold text-[#4dffab] transition hover:border-[#00ff88] hover:bg-emerald-500/20"
          >
            <Terminal className="h-4 w-4 text-[#00ff88]" />
            Autofill Demo Admin Credentials
          </button>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono-tech text-xs text-slate-300 uppercase">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@qengine.lk"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00ff88]"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs text-slate-300 uppercase">
                Security Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00ff88]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00ff88] py-3 text-sm font-bold text-slate-950 transition hover:bg-[#33ff9f] disabled:opacity-60 glow-neon"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading ? "Verifying Clearance..." : "Enter Admin Core"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            Are you a student?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#00ff88] hover:text-[#4dffab]"
            >
              Go to Student Portal →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
