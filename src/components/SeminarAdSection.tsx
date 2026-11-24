"use client";

import { useEffect, useState } from "react";
import { X, Calendar, MessageCircle, Tv, Sparkles, Maximize2 } from "lucide-react";

const SCHEDULE = [
  { date: "Nov 25", time: "7:30 PM", topic: "HTML" },
  { date: "Nov 26", time: "7:30 PM", topic: "විද්‍යුත් පැතුරුම්පත් (Excel)" },
  { date: "Nov 28", time: "7:30 PM", topic: "දත්ත සමුදාය (Database)" },
  { date: "Nov 30", time: "7:30 PM", topic: "2nd Part පළවෙනි ප්‍රශ්නය" },
  { date: "Dec 01", time: "7:30 PM", topic: "Pascal" },
];

export default function SeminarAdSection() {
  const [popupOpen, setPopupOpen] = useState(false);

  // Trigger popup automatically every time a student logs in or signs up
  useEffect(() => {
    try {
      const shouldShow = sessionStorage.getItem("ictezy_show_seminar_ad");
      if (shouldShow === "1") {
        sessionStorage.removeItem("ictezy_show_seminar_ad");
        const t = setTimeout(() => setPopupOpen(true), 250);
        return () => clearTimeout(t);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Close popup on Escape key
  useEffect(() => {
    if (!popupOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopupOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popupOpen]);

  return (
    <>
      {/* ========================================================== */}
      {/* LOGIN POPUP AD MODAL (Shows every time a student logs in)  */}
      {/* ========================================================== */}
      {popupOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
          onClick={() => setPopupOpen(false)}
        >
          <div
            className="animate-card-reveal relative flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#00ff88]/50 bg-[#05100a] shadow-[0_0_50px_-10px_rgba(0,255,136,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-emerald-500/20 bg-[#030906] px-4 py-2.5">
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold tracking-wider text-[#00ff88] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                FEATURED // FINAL SEMINAR SERIES
              </span>
              <button
                type="button"
                onClick={() => setPopupOpen(false)}
                aria-label="Close ad"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-rose-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Full Poster Image */}
            <div className="overflow-y-auto bg-black/60 p-2.5 sm:p-3">
              <img
                src="/images/seminar-ad.jpg"
                alt="O/L ICT Final Seminar Series — Sadeepa Premerathna"
                className="mx-auto max-h-[65dvh] w-auto rounded-xl object-contain"
              />
            </div>

            {/* Bottom Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-emerald-500/20 bg-[#030906] px-4 py-3">
              <a
                href="https://wa.me/94702231630"
                target="_blank"
                rel="noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#00ff88] px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-[#33ff9f] glow-neon"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp: 0702231630
              </a>
              <button
                type="button"
                onClick={() => setPopupOpen(false)}
                className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#00ff88]/50 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* HOME PAGE FEATURED AD BANNER SECTION                       */}
      {/* ========================================================== */}
      <section className="relative border-b border-emerald-500/15 bg-[#040a07] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="hud-panel relative overflow-hidden rounded-3xl border border-[#00ff88]/30 p-5 sm:p-8">
            <div className="hud-shimmer-line absolute inset-x-0 top-0 h-[2px]" />

            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              {/* Left: Poster Showcase (Click to enlarge) */}
              <div className="lg:col-span-5">
                <button
                  type="button"
                  onClick={() => setPopupOpen(true)}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-[#00ff88]/35 bg-black/50 shadow-[0_0_30px_-10px_rgba(0,255,136,0.35)] transition hover:border-[#00ff88]"
                >
                  <img
                    src="/images/seminar-ad.jpg"
                    alt="O/L ICT Final Seminar Series Poster"
                    className="mx-auto max-h-[420px] w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-black/75 px-3 py-1.5 font-mono-tech text-[10px] font-bold text-[#4dffab] backdrop-blur-md">
                    <Maximize2 className="h-3 w-3" />
                    VIEW POSTER
                  </span>
                </button>
              </div>

              {/* Right: Seminar Details & Schedule */}
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/10 px-3.5 py-1 font-mono-tech text-[11px] font-bold tracking-widest text-amber-300 uppercase">
                  <Tv className="h-3.5 w-3.5" />
                  YOUTUBE LIVE // SPECIAL ANNOUNCEMENT
                </div>

                <h2 className="mt-3 font-display text-2xl font-black tracking-tight text-white sm:text-4xl">
                  O/L ICT —{" "}
                  <span className="text-[#00ff88]">FINAL SEMINAR SERIES</span>
                </h2>

                <p className="mt-2 text-sm text-slate-300 sm:text-base">
                  Past Paper ප්‍රශ්න සමගින් පාඩම් ආවරණය —{" "}
                  <strong className="text-white">Sadeepa Premerathna</strong>{" "}
                  (BSc Hons in IT, SLIIT). ලංකාවටම Online YouTube LIVE!
                </p>

                {/* Schedule Grid */}
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {SCHEDULE.map((item) => (
                    <div
                      key={item.date}
                      className="flex items-center gap-3 rounded-xl border border-slate-800/90 bg-slate-950/70 px-3.5 py-2.5"
                    >
                      <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#00ff88]/15 px-2.5 py-1 font-mono-tech text-[11px] font-bold text-[#00ff88]">
                        <Calendar className="h-3 w-3" />
                        {item.date}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">
                          {item.topic}
                        </div>
                        <div className="font-mono-tech text-[10px] text-slate-400">
                          රෑ {item.time}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* CTAs */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href="https://wa.me/94702231630"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#00ff88] px-5 py-3 text-xs font-bold text-slate-950 transition hover:bg-[#33ff9f] glow-neon sm:text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Join WhatsApp Group (0702231630)
                  </a>
                  <button
                    type="button"
                    onClick={() => setPopupOpen(true)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#00ff88]/35 bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-[#4dffab] transition hover:bg-emerald-500/20 sm:text-sm"
                  >
                    <Maximize2 className="h-4 w-4" />
                    Full Poster
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
