"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Play, Cpu } from "lucide-react";

// Pure Web Audio API synthesized Supercar Engine Rev + Turbo Whoosh
function playSupercarBoostSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Deep sporty engine rev sweep (sawtooth filtered)
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(65, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.45);
    osc.frequency.exponentialRampToValueAtTime(125, now + 0.65);
    osc.frequency.exponentialRampToValueAtTime(340, now + 1.05);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + 0.85);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.15);
    gain.gain.setValueAtTime(0.24, now + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);

    // 2. High-speed air / turbo whoosh
    const bufferSize = Math.floor(ctx.sampleRate * 1.0);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(400, now + 0.15);
    band.frequency.exponentialRampToValueAtTime(2400, now + 0.65);
    band.frequency.exponentialRampToValueAtTime(600, now + 1.05);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.18, now + 0.55);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);

    noise.connect(band);
    band.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now + 0.1);
    noise.stop(now + 1.15);
  } catch {
    // Ignore if browser blocks audio
  }
}

export default function MissionStartIntro() {
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "driving" | "fading">("idle");

  function handleStartMission() {
    if (phase !== "idle") return;
    playSupercarBoostSound();
    setPhase("driving");

    setTimeout(() => {
      setPhase("fading");
    }, 900);

    setTimeout(() => {
      router.push("/register");
    }, 1220);
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#020604] text-slate-100 select-none">
      {/* Fullscreen Technical Video Background */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="animate-ken-burns pointer-events-none fixed inset-0 h-full w-full object-cover opacity-55"
      >
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
      </video>

      {/* Dark Vignette */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#020604]/75 via-[#020604]/40 to-[#020604]/90" />

      {/* ========================================================== */}
      {/* SUPERCAR BOOST ANIMATION LAYER                             */}
      {/* ========================================================== */}
      {phase !== "idle" && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden">
          {/* Neon Road Reflection Line */}
          <div className="absolute top-[60%] h-[2px] w-full bg-gradient-to-r from-transparent via-[#00ff88]/70 to-transparent shadow-[0_0_24px_#00ff88]" />

          {/* High-Speed Neon Slipstream Streaks */}
          <div
            className="animate-speed-streak absolute top-[44%] left-0 h-[2px] w-80 bg-gradient-to-r from-transparent via-[#00ff88] to-white"
            style={{ animationDelay: "120ms" }}
          />
          <div
            className="animate-speed-streak absolute top-[52%] left-0 h-[3px] w-96 bg-gradient-to-r from-transparent via-[#4dffab] to-white"
            style={{ animationDelay: "60ms" }}
          />
          <div
            className="animate-speed-streak absolute top-[58%] left-0 h-[2px] w-72 bg-gradient-to-r from-transparent via-emerald-400 to-[#00ff88]"
            style={{ animationDelay: "180ms" }}
          />

          {/* Cyber Supercar SVG speeding Left -> Right */}
          <div className="animate-car-boost relative flex items-center">
            {/* Nitro Exhaust Flame Trail */}
            <div
              className="-mr-8 h-10 w-56 rounded-l-full blur-md"
              style={{
                background:
                  "linear-gradient(90deg, transparent 0%, rgba(0,255,136,0.35) 45%, rgba(0,255,136,0.95) 85%, #ffffff 100%)",
              }}
            />

            {/* Sleek Neon Cyber Supercar */}
            <svg
              width="460"
              height="170"
              viewBox="0 0 460 170"
              className="relative z-10 overflow-visible drop-shadow-[0_14px_28px_rgba(0,255,136,0.45)]"
            >
              {/* Headlight Cone Beam */}
              <polygon
                points="428,96 640,52 640,145 428,112"
                fill="url(#headlightBeam)"
                opacity="0.75"
              />
              <defs>
                <linearGradient id="headlightBeam" x1="0%" y1="50%" x2="100%" y2="50%">
                  <stop offset="0%" stopColor="#00ff88" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#86ffbf" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#00ff88" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="carBody" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0f1f17" />
                  <stop offset="55%" stopColor="#07120c" />
                  <stop offset="100%" stopColor="#030705" />
                </linearGradient>
                <linearGradient id="cabinGlass" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#00ff88" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#02140b" stopOpacity="0.9" />
                </linearGradient>
              </defs>

              {/* Neon Underglow */}
              <ellipse cx="230" cy="144" rx="185" ry="12" fill="#00ff88" opacity="0.4" className="blur-md" />

              {/* Rear Aero Wing / Spoiler */}
              <path
                d="M28 64 L78 64 L72 78 L42 78 Z"
                fill="#07120c"
                stroke="#00ff88"
                strokeWidth="2"
              />

              {/* Main Low-Slung Supercar Chassis */}
              <path
                d="M42 118 L34 86 L92 78 L168 42 L286 42 L352 74 L434 88 L442 114 L424 128 L382 128 C382 102 332 102 332 128 L142 128 C142 102 92 102 92 128 L52 128 Z"
                fill="url(#carBody)"
                stroke="#00ff88"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Aerodynamic Cockpit Canopy */}
              <path
                d="M168 48 L276 48 L332 76 L142 76 Z"
                fill="url(#cabinGlass)"
                stroke="#4dffab"
                strokeWidth="1.5"
              />

              {/* Neon Side Accent Trim */}
              <path
                d="M148 98 L322 92 L340 104 L144 108 Z"
                fill="#00ff88"
                opacity="0.22"
              />
              <line
                x1="146"
                y1="100"
                x2="328"
                y2="94"
                stroke="#00ff88"
                strokeWidth="2.5"
              />

              {/* Glowing Rear Tail Light */}
              <rect x="35" y="88" width="16" height="7" rx="2" fill="#ff2e55" />

              {/* Glowing Front LED Headlight */}
              <path
                d="M398 92 L434 94 L428 103 L394 100 Z"
                fill="#ffffff"
                style={{ filter: "drop-shadow(0 0 10px #00ff88)" }}
              />

              {/* Rear Wheel */}
              <g className="animate-wheel-spin">
                <circle cx="117" cy="126" r="28" fill="#050a08" stroke="#1e293b" strokeWidth="6" />
                <circle cx="117" cy="126" r="18" fill="none" stroke="#00ff88" strokeWidth="2.5" />
                <line x1="117" y1="108" x2="117" y2="144" stroke="#4dffab" strokeWidth="2" />
                <line x1="99" y1="126" x2="135" y2="126" stroke="#4dffab" strokeWidth="2" />
                <circle cx="117" cy="126" r="5" fill="#00ff88" />
              </g>

              {/* Front Wheel */}
              <g className="animate-wheel-spin">
                <circle cx="357" cy="126" r="28" fill="#050a08" stroke="#1e293b" strokeWidth="6" />
                <circle cx="357" cy="126" r="18" fill="none" stroke="#00ff88" strokeWidth="2.5" />
                <line x1="357" y1="108" x2="357" y2="144" stroke="#4dffab" strokeWidth="2" />
                <line x1="339" y1="126" x2="375" y2="126" stroke="#4dffab" strokeWidth="2" />
                <circle cx="357" cy="126" r="5" fill="#00ff88" />
              </g>
            </svg>
          </div>
        </div>
      )}

      {/* Smooth Fade Curtain to Create Account (/register) */}
      <div
        className={`pointer-events-none fixed inset-0 z-50 bg-[#020604] transition-opacity duration-350 ${
          phase === "fading" ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* ========================================================== */}
      {/* SIMPLE GAMING START MISSION CONTENT                        */}
      {/* ========================================================== */}
      <div
        className={`relative z-20 flex flex-col items-center px-4 text-center transition-all duration-300 ${
          phase !== "idle" ? "-translate-x-10 opacity-0" : "translate-x-0 opacity-100"
        }`}
      >
        <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#00ff88]/35 bg-black/50 px-4 py-1.5 backdrop-blur-md">
          <Cpu className="h-4 w-4 text-[#00ff88]" />
          <span className="font-mono-tech text-xs font-bold tracking-[0.25em] text-[#4dffab] uppercase">
            Q-ENGINE // ARENA
          </span>
        </div>

        <h1 className="animate-title-glow font-display text-5xl font-black italic tracking-wider text-white sm:text-7xl">
          READY TO <span className="text-[#00ff88]">PLAY?</span>
        </h1>

        <p className="mt-3 font-mono-tech text-xs tracking-[0.22em] text-slate-300 uppercase sm:text-sm">
          Technical Exam Arena &amp; Live Leaderboard
        </p>

        <button
          type="button"
          onClick={handleStartMission}
          className="game-panel-clip group relative mt-10 inline-flex items-center gap-3.5 bg-[#00ff88] px-10 py-4 font-display text-lg font-black italic tracking-[0.18em] text-slate-950 uppercase transition-all duration-200 hover:scale-105 hover:bg-[#33ff9f] active:scale-95 glow-neon"
        >
          <Play className="h-5 w-5 fill-slate-950 transition-transform duration-200 group-hover:translate-x-1" />
          START MISSION
        </button>

        <div className="mt-5 font-mono-tech text-[10px] tracking-[0.25em] text-slate-400 uppercase animate-pulse">
          CLICK TO LAUNCH &amp; CREATE ACCOUNT
        </div>
      </div>
    </div>
  );
}
