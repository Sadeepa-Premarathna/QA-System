"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Cpu,
  Home,
  Trophy,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  LogIn,
  Sparkles,
  ClipboardCheck,
  Menu,
  X,
  Award,
  Bell,
  CheckCheck,
  Users,
} from "lucide-react";

export interface NavUser {
  id: string;
  name: string;
  email: string;
  role: "STUDENT" | "ADMIN";
  indexNumber?: string | null;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  paperId?: string | null;
  isRead: boolean;
  createdAt: string;
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Student live notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [liveToast, setLiveToast] = useState<NotificationItem | null>(null);
  const lastTopNotifId = useRef<string | null>(null);

  const isAdminRoute = pathname.startsWith("/admin");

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

  // Poll notifications for logged-in Students
  useEffect(() => {
    if (!user || user.role !== "STUDENT") return;
    let active = true;

    async function fetchNotifs() {
      try {
        const res = await fetch("/api/notifications");
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        const list: NotificationItem[] = data.notifications || [];
        setNotifications(list);
        setUnreadCount(data.unreadCount || 0);

        const newestUnread = list.find((n) => !n.isRead);
        if (newestUnread) {
          if (
            lastTopNotifId.current &&
            lastTopNotifId.current !== newestUnread.id
          ) {
            setLiveToast(newestUnread);
            setTimeout(() => setLiveToast(null), 6500);
          }
          lastTopNotifId.current = newestUnread.id;
        }
      } catch {
        // ignore transient network errors
      }
    }

    fetchNotifs();
    const interval = setInterval(fetchNotifs, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [user, pathname]);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }

  async function handleNotifClick(n: NotificationItem) {
    if (!n.isRead) {
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: n.id }),
      });
      setNotifications((prev) =>
        prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    setNotifOpen(false);
    router.push("/marks");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/login");
    router.refresh();
  }

  // Strictly separated navigation per role — Students NEVER see Admin items
  const navLinks =
    user?.role === "ADMIN"
      ? [
          {
            href: "/admin",
            label: "Admin Core",
            icon: ShieldCheck,
          },
          {
            href: "/admin/students",
            label: "Students",
            icon: Users,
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
          {
            href: "/leaderboard",
            label: "Leaderboard",
            icon: Trophy,
          },
        ]
      : user?.role === "STUDENT"
      ? [
          {
            href: "/",
            label: "Home",
            icon: Home,
          },
          {
            href: "/dashboard",
            label: "Exam Arena",
            icon: LayoutDashboard,
          },
          {
            href: "/marks",
            label: "My Marks",
            icon: Award,
          },
          {
            href: "/leaderboard",
            label: "Leaderboard",
            icon: Trophy,
          },
        ]
      : isAdminRoute
      ? []
      : [
          {
            href: "/leaderboard",
            label: "Leaderboard",
            icon: Trophy,
          },
        ];

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-emerald-500/15 bg-[#030705]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Brand Logo */}
          <Link
            href={user?.role === "ADMIN" ? "/admin" : "/"}
            className="group flex items-center gap-3"
          >
            <img
              src="/images/ezy-logo.png?v=2"
              alt="ICT Ezy Logo"
              className="h-11 w-auto shrink-0 object-contain drop-shadow-[0_0_10px_rgba(0,255,136,0.25)] transition group-hover:scale-105 sm:h-12"
            />
            <div className="hidden flex-col border-l border-emerald-500/25 pl-3 leading-tight sm:flex">
              <span className="font-display text-sm font-bold tracking-wide text-white">
                ICT <span className="text-[#00ff88]">Ezy</span>
              </span>
              <span className="font-mono-tech text-[9px] tracking-[0.2em] text-slate-400 uppercase">
                {user?.role === "ADMIN" || isAdminRoute
                  ? "ADMIN // OPERATIONS"
                  : "LMS ARENA"}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                (item.href !== "/" &&
                  item.href !== "/admin" &&
                  pathname.startsWith(item.href + "/"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium tracking-wide transition ${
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

          {/* Right Controls: Notification Bell (Students) + Auth */}
          <div className="hidden items-center gap-2.5 md:flex">
            {loaded && user ? (
              <>
                {/* Live Marks Notification Bell for Students */}
                {user.role === "STUDENT" && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setNotifOpen(!notifOpen)}
                      className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-300 transition hover:border-[#00ff88]/50 hover:text-[#4dffab]"
                      title="Marks Notifications"
                    >
                      <Bell className="h-4 w-4" />
                      {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#00ff88] px-1 font-mono-tech text-[10px] font-black text-slate-950 shadow-[0_0_12px_#00ff88]">
                          {unreadCount}
                        </span>
                      )}
                    </button>

                    {notifOpen && (
                      <div className="hud-panel absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#00ff88]/30 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-emerald-500/15 px-4 py-3">
                          <span className="font-mono-tech text-[11px] font-bold tracking-wider text-[#00ff88] uppercase">
                            Notifications ({unreadCount} new)
                          </span>
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={markAllRead}
                              className="inline-flex items-center gap-1 font-mono-tech text-[10px] text-slate-400 hover:text-[#4dffab]"
                            >
                              <CheckCheck className="h-3.5 w-3.5" />
                              Mark all read
                            </button>
                          )}
                        </div>

                        <div className="max-h-80 divide-y divide-slate-800/80 overflow-y-auto">
                          {notifications.length === 0 ? (
                            <div className="px-4 py-8 text-center text-xs text-slate-400">
                              No notifications yet. You&apos;ll be alerted here when your Essay marks are released!
                            </div>
                          ) : (
                            notifications.map((n) => (
                              <button
                                key={n.id}
                                type="button"
                                onClick={() => handleNotifClick(n)}
                                className={`w-full px-4 py-3 text-left transition hover:bg-emerald-500/10 ${
                                  !n.isRead ? "bg-[#00ff88]/8" : ""
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-bold text-white">
                                    {n.title}
                                  </span>
                                  {!n.isRead && (
                                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#00ff88]" />
                                  )}
                                </div>
                                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                                  {n.message}
                                </p>
                                <div className="mt-1.5 font-mono-tech text-[10px] text-slate-500">
                                  {new Date(n.createdAt).toLocaleString()}
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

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
            ) : loaded && !isAdminRoute ? (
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
                  className="rounded-lg bg-[#00ff88] px-4 py-2 text-xs font-bold tracking-wide text-slate-950 transition hover:bg-[#33ff9f] glow-neon"
                >
                  Enroll Now
                </Link>
              </>
            ) : loaded && isAdminRoute ? (
              <span className="font-mono-tech text-[11px] text-slate-500 uppercase">
                RESTRICTED ACCESS
              </span>
            ) : (
              <div className="h-8 w-24 animate-pulse rounded-lg bg-slate-800/70" />
            )}
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            {user?.role === "STUDENT" && (
              <Link
                href="/marks"
                className="relative rounded-lg border border-slate-800 p-2 text-slate-300"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#00ff88] px-1 font-mono-tech text-[10px] font-black text-slate-950">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-lg border border-slate-800 p-2 text-slate-300"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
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
                ) : !isAdminRoute ? (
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
                ) : null}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* LIVE FLOATING NOTIFICATION TOAST WHEN NEW MARKS ARRIVE */}
      {liveToast && (
        <div className="animate-card-reveal fixed bottom-4 left-4 right-4 z-50 rounded-2xl border border-[#00ff88]/60 bg-[#05120b]/95 p-4 shadow-[0_0_32px_rgba(0,255,136,0.35)] backdrop-blur-xl sm:bottom-5 sm:left-auto sm:right-5 sm:max-w-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00ff88]/20 text-[#00ff88]">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <div className="font-mono-tech text-[11px] font-bold text-[#00ff88] uppercase">
                  {liveToast.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {liveToast.message}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setLiveToast(null);
                    handleNotifClick(liveToast);
                  }}
                  className="mt-2 font-mono-tech text-[11px] font-bold text-[#4dffab] hover:underline"
                >
                  View My Marks →
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="text-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
