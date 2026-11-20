"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { LogIn, ShieldCheck, GraduationCap, AlertCircle, ArrowRight } from "lucide-react";

export default function LoginPage() {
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
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed.");
        setLoading(false);
        return;
      }
      if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  function fillDemo(type: "student" | "admin") {
    if (type === "admin") {
      setEmail("admin@qengine.lk");
      setPassword("admin123");
    } else {
      setEmail("sadeepa@student.lk");
      setPassword("student123");
    }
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
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        >
          <source src="/videos/hero-bg.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-[#030705]/75 backdrop-blur-[2px]" />
        <div className="tech-grid-bg pointer-events-none absolute inset-0 opacity-60" />

        <div className="hud-panel relative z-10 w-full max-w-md rounded-2xl p-8">
          <div className="mb-6">
            <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[#00ff88] uppercase">
              // AUTHENTICATION PORTAL
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-white">
              Sign in to Q-ENGINE
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Access your exam arena, essay uploads, and live leaderboard rank.
            </p>
          </div>

          {/* Quick Demo Credentials */}
          <div className="mb-6 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemo("student")}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:border-[#00ff88] hover:bg-emerald-500/20"
            >
              <GraduationCap className="h-4 w-4 text-[#00ff88]" />
              Demo Student
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin")}
              className="flex items-center justify-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-200 transition hover:border-emerald-400 hover:bg-emerald-500/20"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Demo Admin
            </button>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono-tech text-xs text-slate-300 uppercase">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@qengine.lk"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-[#00ff88]"
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono-tech text-xs text-slate-300 uppercase">
                Password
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
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00ff88] py-3 text-sm font-bold text-slate-950 transition hover:bg-[#33ff9f] disabled:opacity-60 glow-cyan"
            >
              <LogIn className="h-4 w-4" />
              {loading ? "Authenticating..." : "Authenticate & Enter"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            New student?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#00ff88] hover:text-[#4dffab]"
            >
              Create your account →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
