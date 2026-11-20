"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Cpu,
  Trophy,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  LogIn,
  Sparkles,
  ClipboardCheck,
  Menu,
  X,
} from "lucide-react";

export interface NavUser {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  indexNumber?: string | null;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (active) {
          setUser(d.user || null);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  const navLinks = [
    ...(user
      ? [
          {
            href: "/dashboard",
            label: "Exam Arena",
            icon: LayoutDashboard,
          },
        ]
      : []),
    {
      href: "/leaderboard",
      label: "Leaderboard",
      icon: Trophy,
    },
    ...(user?.role === "ADMIN"
      ? [
          {
            href: "/admin",
            label: "Admin Core",
            icon: ShieldCheck,
          },
          {
            href: "/admin/papers/new",
            label: "AI Paper Studio",
            icon: Sparkles,
          },
          {
            href: "/admin/grading",
            label: "Essay Grading",
            icon: ClipboardCheck,
          },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-500/15 bg-[#030705]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#00ff88]/40 bg-emerald-500/10 text-[#4dffab] transition group-hover:border-[#33ff9f] group-hover:shadow-[0_0_18px_rgba(0,255,136,0.45)]">
            <Cpu className="h-5 w-5" />
            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#00ff88] animate-pulse-dot" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-base font-bold tracking-wider text-white">
              Q<span className="text-[#00ff88]">-ENGINE</span>
            </span>
            <span className="font-mono-tech text-[10px] tracking-[0.2em] text-slate-400 uppercase">
              LMS // TELEMETRY
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium tracking-wide transition ${
                  active
                    ? "border border-[#00ff88]/35 bg-[#00ff88]/12 text-[#4dffab]"
                    : "border border-transparent text-slate-300 hover:border-slate-700/80 hover:bg-slate-800/50 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Auth Controls */}
        <div className="hidden items-center gap-3 md:flex">
          {loaded && user ? (
            <>
              <div className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-1.5">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/20 font-mono-tech text-xs font-bold text-[#4dffab]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="text-xs font-semibold text-slate-100">
                    {user.name}
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#00ff88]">
                    {user.role === "ADMIN" ? "SYS.ADMIN" : user.indexNumber || "STUDENT"}
                  </span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-300"
                title="Logout"
              >
                <LogOut className="h-3.5 w-3.5" />
                Exit
              </button>
            </>
          ) : loaded ? (
            <>
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-lg border border-slate-700/80 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-[#00ff88]/50 hover:text-[#4dffab]"
              >
                <LogIn className="h-3.5 w-3.5" />
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-[#00ff88] px-4 py-2 text-xs font-bold tracking-wide text-slate-950 transition hover:bg-[#33ff9f] glow-cyan"
              >
                Enroll Now
              </Link>
            </>
          ) : (
            <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-800/70" />
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg border border-slate-800 p-2 text-slate-300 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-emerald-500/15 bg-[#050d09] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-200 hover:bg-slate-800/70"
                >
                  <Icon className="h-4 w-4 text-[#00ff88]" />
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 border-t border-slate-800 pt-3">
              {user ? (
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 py-2 text-sm text-rose-300"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out ({user.name})
                </button>
              ) : (
                <div className="flex gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-lg border border-slate-700 py-2 text-center text-sm text-slate-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 rounded-lg bg-[#00ff88] py-2 text-center text-sm font-bold text-slate-950"
                  >
                    Enroll
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
