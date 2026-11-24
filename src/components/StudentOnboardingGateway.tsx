"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Trophy,
  Lock,
  Mail,
  User,
  Play,
  LogIn,
  Power,
} from "lucide-react";
import BackgroundVideo from "@/components/BackgroundVideo";

interface GatewayStats {
  papers: number;
  students: number;
}

export default function StudentOnboardingGateway({
  stats,
}: {
  stats?: GatewayStats;
}) {
  const router = useRouter();

  // Stage: "off" (dark room with hanging bulb) -> "igniting" (bulb turns ON, light floods) -> "signup" (clean game Sign Up UI)
  const [powerStage, setPowerStage] = useState<"off" | "igniting" | "signup">("signup");
  const [cordPulled, setCordPulled] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [launching, setLaunching] = useState(false);

  function handlePowerOn() {
    if (powerStage !== "off") return;
    setCordPulled(true);
    setTimeout(() => setCordPulled(false), 260);
    setPowerStage("igniting");
    setTimeout(() => {
      setPowerStage("signup");
    }, 950);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        setLoading(false);
        return;
      }

      try {
        sessionStorage.setItem("ictezy_show_seminar_ad", "1");
      } catch {}
      setLaunching(true);
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 900);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  const isLit = powerStage === "igniting" || powerStage === "signup";

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#020503] text-slate-100">
      {/* Fullscreen Video Background — fades in when Bulb turns ON */}
      <BackgroundVideo
        className={`animate-ken-burns pointer-events-none fixed inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
          powerStage === "signup"
            ? "opacity-55"
            : powerStage === "igniting"
            ? "opacity-30"
            : "opacity-0"
        }`}
      />

      {/* Dynamic Room Illumination Overlay */}
      <div
        className={`pointer-events-none fixed inset-0 transition-opacity duration-1000 ${
          isLit ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 24%, rgba(0,255,136,0.28) 0%, rgba(0,255,136,0.08) 38%, rgba(2,5,3,0.88) 78%)",
        }}
      />

      {/* Clean Vignette once in signup stage */}
      {powerStage === "signup" && (
        <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#020604]/75 via-[#020604]/45 to-[#020604]/90" />
      )}

      {/* ========================================================== */}
      {/* STAGE 1 & 2: INTERACTIVE HANGING BULB POWER-ON SCREEN      */}
      {/* ========================================================== */}
      {powerStage !== "signup" && (
        <div className="relative z-30 flex min-h-screen flex-col items-center justify-between px-4 pb-16">
          {/* Hanging Bulb Assembly from top ceiling */}
          <div className="animate-bulb-sway flex flex-col items-center">
            {/* Ceiling Cord */}
            <div className="h-28 w-[3px] bg-gradient-to-b from-slate-700 via-slate-500 to-slate-400 sm:h-36" />

            {/* Interactive Clickable Bulb */}
            <button
              type="button"
              onClick={handlePowerOn}
              aria-label="Turn on the light bulb"
              className="group relative flex flex-col items-center focus:outline-none"
            >
              {/* Massive Neon Light Bloom when turned ON */}
              <div
                className={`pointer-events-none absolute -inset-24 rounded-full transition-all duration-700 ${
                  isLit
                    ? "scale-125 bg-[#00ff88]/30 blur-3xl opacity-100"
                    : "scale-75 bg-[#00ff88]/0 blur-2xl opacity-0 group-hover:bg-[#00ff88]/10 group-hover:opacity-100"
                }`}
              />

              {/* Bulb SVG */}
              <svg
                width="130"
                height="180"
                viewBox="0 0 130 180"
                className="relative z-10 overflow-visible transition-transform duration-300 group-hover:scale-105"
              >
                {/* Metal Socket Cap */}
                <rect
                  x="46"
                  y="0"
                  width="38"
                  height="16"
                  rx="4"
                  fill="#1e293b"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <rect
                  x="42"
                  y="14"
                  width="46"
                  height="22"
                  rx="4"
                  fill="#0f172a"
                  stroke={isLit ? "#00ff88" : "#334155"}
                  strokeWidth="1.5"
                />
                <line x1="46" y1="21" x2="84" y2="21" stroke="#334155" strokeWidth="1.5" />
                <line x1="46" y1="28" x2="84" y2="28" stroke="#334155" strokeWidth="1.5" />

                {/* Glass Bulb Envelope */}
                <path
                  d="M44 36 C44 54, 18 68, 18 104 C18 134, 39 156, 65 156 C91 156, 112 134, 112 104 C112 68, 86 54, 86 36 Z"
                  fill={isLit ? "rgba(0, 255, 136, 0.24)" : "rgba(15, 23, 42, 0.55)"}
                  stroke={isLit ? "#00ff88" : "#334155"}
                  strokeWidth={isLit ? "2.5" : "2"}
                  className="transition-all duration-500"
                />

                {/* Inner Bright Core Glow when ON */}
                {isLit && (
                  <circle
                    cx="65"
                    cy="102"
                    r="34"
                    fill="#00ff88"
                    opacity="0.45"
                    className="blur-md"
                  />
                )}

                {/* Internal Filament Wires */}
                <path
                  d="M54 38 L54 88 M76 38 L76 88"
                  stroke={isLit ? "#86ffbf" : "#475569"}
                  strokeWidth="1.8"
                />
                {/* Glowing Zig-Zag Filament */}
                <path
                  d="M54 88 L59 102 L65 88 L71 102 L76 88"
                  fill="none"
                  stroke={isLit ? "#ffffff" : "#475569"}
                  strokeWidth={isLit ? "3" : "2"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={
                    isLit
                      ? { filter: "drop-shadow(0 0 10px #00ff88)" }
                      : undefined
                  }
                />

                {/* Glass Reflection Highlight */}
                <path
                  d="M34 86 C31 102, 34 118, 43 130"
                  fill="none"
                  stroke="white"
                  strokeOpacity={isLit ? "0.55" : "0.15"}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              {/* Pull Cord below Bulb */}
              <div
                className={`flex flex-col items-center transition-transform duration-200 ${
                  cordPulled ? "translate-y-4" : "translate-y-0"
                }`}
              >
                <div className="h-10 w-[2px] bg-slate-500 group-hover:bg-[#00ff88]/80" />
                <div
                  className={`h-4 w-4 rounded-full border-2 transition-all ${
                    isLit
                      ? "border-[#00ff88] bg-[#00ff88] shadow-[0_0_14px_#00ff88]"
                      : "border-slate-400 bg-slate-900 group-hover:border-[#00ff88]"
                  }`}
                />
              </div>
            </button>
          </div>

          {/* Bottom Power Prompt & Switch Button */}
          <div className="flex flex-col items-center text-center">
            <div className="font-display text-2xl font-black italic tracking-widest text-white sm:text-3xl">
              Q<span className="text-[#00ff88]">-ENGINE</span>
            </div>

            {isLit ? (
              <div className="mt-4 font-mono-tech text-xs tracking-[0.25em] text-[#00ff88] uppercase animate-pulse">
                POWERING ON ARENA...
              </div>
            ) : (
              <>
                <p className="mt-2 font-mono-tech text-xs tracking-[0.2em] text-slate-400 uppercase">
                  Turn on the light to enter
                </p>
                <button
                  type="button"
                  onClick={handlePowerOn}
                  className="mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#00ff88]/50 bg-[#00ff88]/10 px-7 py-3 font-mono-tech text-xs font-bold tracking-[0.2em] text-[#4dffab] uppercase transition hover:border-[#00ff88] hover:bg-[#00ff88] hover:text-slate-950 hover:shadow-[0_0_28px_rgba(0,255,136,0.55)]"
                >
                  <Power className="h-4 w-4" />
                  Switch On
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* STAGE 3: SIMPLE GAME-STYLE SIGN UP UI (AFTER LIGHT IS ON)  */}
      {/* ========================================================== */}
      {powerStage === "signup" && (
        <>
          {/* Minimal Launch Transition Overlay */}
          {launching && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#020604]/90 backdrop-blur-lg">
              <div className="font-display text-3xl font-black italic tracking-wider text-white">
                WELCOME, <span className="text-[#00ff88]">{name.toUpperCase()}</span>
              </div>
              <div className="mt-2 font-mono-tech text-xs tracking-[0.25em] text-[#4dffab] uppercase">
                ENTERING EXAM ARENA...
              </div>
              <div className="mt-5 h-1 w-56 overflow-hidden rounded-full bg-slate-800">
                <div className="hud-shimmer-line h-full w-full" />
              </div>
            </div>
          )}

          {/* Minimal Game Top Bar */}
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
                <span className="hidden sm:inline">Leaderboard</span>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#00ff88]/40 bg-[#00ff88]/10 px-3 py-2 font-mono-tech text-[11px] font-bold text-[#4dffab] backdrop-blur-md transition hover:border-[#00ff88] hover:bg-[#00ff88]/20 sm:px-4 sm:text-xs"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
            </div>
          </header>

          {/* Centered Clean Game-Style Create Account Card */}
          <main className="animate-card-reveal relative z-10 flex flex-1 items-center justify-center px-4 py-8">
            <div className="w-full max-w-md">
              <div className="mb-6 text-center">
                <h1 className="animate-title-glow font-display text-4xl font-black italic tracking-wider text-white sm:text-5xl">
                  JOIN THE <span className="text-[#00ff88]">ARENA</span>
                </h1>
                <p className="mt-2 font-mono-tech text-xs tracking-[0.2em] text-slate-300 uppercase">
                  Create your player account to start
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
                      Player Name
                    </label>
                    <div className="flex items-center gap-3 rounded-lg border border-slate-700/80 bg-[#030a06]/85 px-3.5 transition focus-within:border-[#00ff88] focus-within:shadow-[0_0_18px_-6px_rgba(0,255,136,0.55)]">
                      <User className="h-4 w-4 text-[#00ff88]/70" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full bg-transparent py-3 text-sm text-white placeholder-slate-500 outline-none"
                      />
                    </div>
                  </div>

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
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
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
                    {loading ? "Starting..." : "Create Account & Play"}
                  </button>
                </form>

                <p className="mt-5 text-center text-xs text-slate-400">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-bold text-[#00ff88] hover:text-[#4dffab]"
                  >
                    Sign In →
                  </Link>
                </p>
              </div>
            </div>
          </main>

          {/* Ultra-minimal Footer Status */}
          <footer className="relative z-20 flex items-center justify-center px-6 py-4">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00ff88] animate-pulse-dot" />
              ONLINE • {stats?.papers ?? 0} PAPERS • {stats?.students ?? 0} PLAYERS
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
