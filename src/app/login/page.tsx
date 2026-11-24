"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Trophy,
  Lock,
  Mail,
  Play,
  UserPlus,
} from "lucide-react";
import BackgroundVideo from "@/components/BackgroundVideo";

export default function StudentLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [playerName, setPlayerName] = useState("");
  const [launchSubtitle, setLaunchSubtitle] = useState("ENTERING EXAM ARENA...");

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

      const isAdmin = data.user?.role === "ADMIN";
      if (!isAdmin) {
        try {
          sessionStorage.setItem("ictezy_show_seminar_ad", "1");
        } catch {}
      }
      setPlayerName(data.user?.name || "PLAYER");
      setLaunchSubtitle(isAdmin ? "ENTERING ADMIN CORE..." : "ENTERING EXAM ARENA...");
      setLaunching(true);
      setTimeout(() => {
        router.push(isAdmin ? "/admin" : "/");
        router.refresh();
      }, 850);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#020604] text-slate-100">
      {/* Fullscreen Video Background */}
      <BackgroundVideo className="animate-ken-burns pointer-events-none fixed inset-0 h-full w-full object-cover opacity-55" />

      {/* Clean Dark Vignette */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#020604]/80 via-[#020604]/50 to-[#020604]/90" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(0,255,136,0.12),transparent_55%)]" />

      {/* Minimal Launch Transition Overlay */}
      {launching && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#020604]/90 backdrop-blur-lg">
          <div className="font-display text-3xl font-black italic tracking-wider text-white">
            WELCOME BACK,{" "}
            <span className="text-[#00ff88]">{playerName.toUpperCase()}</span>
          </div>
          <div className="mt-2 font-mono-tech text-xs tracking-[0.25em] text-[#4dffab] uppercase">
            {launchSubtitle}
          </div>
          <div className="mt-5 h-1 w-56 overflow-hidden rounded-full bg-slate-800">
            <div className="hud-shimmer-line h-full w-full" />
          </div>
        </div>
      )}

      {/* Minimal Game Top Bar (Identical to Create Account Page) */}
      <header className="animate-card-reveal relative z-20 flex items-center justify-between gap-2 px-4 py-4 sm:px-10 sm:py-5">
        <Link href="/" className="group flex items-center gap-2">
          <img
            src="/images/ezy-logo.png?v=2"
            alt="ICT Ezy Logo"
            className="h-9 w-auto shrink-0 object-contain drop-shadow-[0_0_10px_rgba(0,255,136,0.25)] transition group-hover:scale-105 sm:h-12"
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/40 px-2.5 py-2 font-mono-tech text-[11px] font-semibold text-slate-200 backdrop-blur-md transition hover:border-amber-400/50 hover:text-amber-300 sm:px-3.5 sm:text-xs"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden xs:inline sm:inline">Leaderboard</span>
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#00ff88]/40 bg-[#00ff88]/10 px-3 py-2 font-mono-tech text-[11px] font-bold text-[#4dffab] backdrop-blur-md transition hover:border-[#00ff88] hover:bg-[#00ff88]/20 sm:px-4 sm:text-xs"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Create Account
          </Link>
        </div>
      </header>

      {/* Centered Clean Game-Style Sign In Card */}
      <main className="animate-card-reveal relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <h1 className="animate-title-glow font-display text-4xl font-black italic tracking-wider text-white sm:text-5xl">
              PLAYER <span className="text-[#00ff88]">SIGN IN</span>
            </h1>
            <p className="mt-2 font-mono-tech text-xs tracking-[0.2em] text-slate-300 uppercase">
              Continue your exam arena career
            </p>
          </div>

          <div className="game-panel-clip hud-panel relative overflow-hidden border border-[#00ff88]/30 p-7 sm:p-8">
            <div className="hud-shimmer-line absolute inset-x-0 top-0 h-[2px]" />

            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                  Email
                </label>
                <div className="flex items-center gap-3 rounded-lg border border-slate-700/80 bg-[#030a06]/85 px-3.5 transition focus-within:border-[#00ff88] focus-within:shadow-[0_0_18px_-6px_rgba(0,255,136,0.55)]">
                  <Mail className="h-4 w-4 text-[#00ff88]/70" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@email.com"
                    className="w-full bg-transparent py-3 text-sm text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-mono-tech text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
                  Password
                </label>
                <div className="flex items-center gap-3 rounded-lg border border-slate-700/80 bg-[#030a06]/85 px-3.5 transition focus-within:border-[#00ff88] focus-within:shadow-[0_0_18px_-6px_rgba(0,255,136,0.55)]">
                  <Lock className="h-4 w-4 text-[#00ff88]/70" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent py-3 text-sm text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || launching}
                className="game-panel-clip group mt-2 flex w-full items-center justify-center gap-2.5 bg-[#00ff88] py-3.5 font-display text-sm font-black italic tracking-widest text-slate-950 uppercase transition hover:bg-[#33ff9f] disabled:opacity-60 glow-neon"
              >
                <Play className="h-4 w-4 fill-slate-950 transition-transform group-hover:scale-110" />
                {loading ? "Authenticating..." : "Sign In & Play"}
              </button>
            </form>

            <p className="mt-5 text-center text-xs text-slate-400">
              New player?{" "}
              <Link
                href="/register"
                className="font-bold text-[#00ff88] hover:text-[#4dffab]"
              >
                Create Account →
              </Link>
            </p>
          </div>
        </div>
      </main>

      {/* Ultra-minimal Footer Status */}
      <footer className="relative z-20 flex items-center justify-center px-6 py-4">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] text-slate-400">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00ff88] animate-pulse-dot" />
          ICT EZY // STUDENT ARENA ONLINE
        </div>
      </footer>
    </div>
  );
}
