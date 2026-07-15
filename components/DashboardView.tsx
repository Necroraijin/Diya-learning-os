"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import type { BackendPlaybook } from "../lib/types";
import RobotMascot from "./RobotMascot";
import {
  Home, BookOpen, Code2, Mic, Briefcase, FileText, Users, Bot,
  Search, Bell, Flame, Play, Sparkles, ArrowRight, CheckCircle2, Circle,
  ChevronDown, Target, LogOut, Menu, X, PhoneOff, StickyNote, Volume2,
  MoreHorizontal, Rocket, Camera, Maximize2, ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

/* ------------------------------------------------------------------ *
 *  Static display data (mirrors the DIYA design mock)
 * ------------------------------------------------------------------ */

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "build", label: "Build", icon: Code2 },
  { id: "practice", label: "Practice", icon: Mic },
  { id: "interview", label: "Interview", icon: Briefcase },
  { id: "career", label: "Career", icon: FileText },
  { id: "community", label: "Community", icon: Users },
  { id: "mentor", label: "Mentor AI", icon: Bot },
] as const;

type TabId = (typeof NAV_ITEMS)[number]["id"];

const WEEKLY = [
  { day: "M", v: 42 },
  { day: "T", v: 58 },
  { day: "W", v: 96, hot: true },
  { day: "T", v: 50 },
  { day: "F", v: 66 },
  { day: "S", v: 30 },
  { day: "S", v: 38 },
];

const TODAY_PLAN = [
  { id: "t1", title: "Complete Authentication API", time: "30m", done: true },
  { id: "t2", title: "Learn PostgreSQL Joins", time: "45m", done: false },
  { id: "t3", title: "Build Real-time Chat App", time: "2h", done: false },
  { id: "t4", title: "Mock Interview with AI", time: "30m", done: false },
];

const RECENT_PROJECTS = [
  { id: "p1", title: "E-commerce Platform", stack: "Next.js, Stripe, MongoDB", pct: 92, tone: "emerald", badge: "E", badgeBg: "bg-slate-900" },
  { id: "p2", title: "AI SaaS Boilerplate", stack: "Next.js, Tailwind, Prisma", pct: 78, tone: "emerald", badge: "AI", badgeBg: "bg-amber-500" },
  { id: "p3", title: "Real-time Chat App", stack: "React, Socket.io, Node.js", pct: 65, tone: "amber", badge: "C", badgeBg: "bg-violet-500" },
];

const FEATURES = [
  { title: "AI That Knows You", desc: "Learns your strengths,\nweaknesses and adapts.", icon: Sparkles },
  { title: "Build Real Projects", desc: "Industry level projects\nfrom big tech companies.", icon: FileText },
  { title: "AI Code Reviewer", desc: "Real-time feedback,\njust like a senior dev.", icon: Code2 },
  { title: "1:1 AI Interview", desc: "Practice with GPT 5.6\nlike a real interviewer.", icon: Mic },
  { title: "Career OS", desc: "Resume, portfolio, jobs,\nall in one place.", icon: Users },
  { title: "Progress Tracking", desc: "Beautiful analytics to\nshow your growth.", icon: Rocket },
];

/* ------------------------------------------------------------------ *
 *  Small shared building blocks
 * ------------------------------------------------------------------ */

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] ${className}`}>
      {children}
    </div>
  );
}

const toneBar: Record<string, string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
};

/* ------------------------------------------------------------------ *
 *  Map the AI-generated Playbook -> dashboard display data
 * ------------------------------------------------------------------ */

type PlanItem = { id: string; title: string; time: string; done: boolean };

type DerivedHome = {
  plan: PlanItem[];
  projects: typeof RECENT_PROJECTS;
  continueTitle: string;
  continueSub: string;
  continuePct: number;
  interviewTitle: string;
  stats: { lessons: number; projects: number; hours: number };
};

const PROJECT_BADGES = ["bg-slate-900", "bg-amber-500", "bg-violet-500", "bg-indigo-500"];

function fmtHours(h: number): string {
  if (!h) return "—";
  if (h < 1) return `${Math.round(h * 60)}m`;
  return `${h % 1 === 0 ? h : h.toFixed(1)}h`;
}

function deriveFromPlaybook(pb: BackendPlaybook): DerivedHome {
  const items = pb.items;

  const plan: PlanItem[] = items.slice(0, 4).map((it) => ({
    id: it.id,
    title: it.title,
    time: fmtHours(it.estimated_hours),
    done: it.status === "done",
  }));

  const projectItems = items.filter((i) => i.type === "project");
  const projects = projectItems.map((p, idx) => {
    const pct = p.status === "done" ? 100 : p.status === "active" ? 60 : 20;
    return {
      id: p.id,
      title: p.title,
      stack: p.skills.slice(0, 3).join(", ") || "—",
      pct,
      tone: pct >= 60 ? "emerald" : "amber",
      badge: p.title.replace(/[^A-Za-z]/g, "").slice(0, 1).toUpperCase() || "P",
      badgeBg: PROJECT_BADGES[idx % PROJECT_BADGES.length],
    };
  });

  const active = items.find((i) => i.status === "active") ?? items[0];
  const interview = items.find((i) => i.type === "interview");
  const doneCount = items.filter((i) => i.status === "done").length;

  return {
    plan,
    projects: projects.length ? projects : RECENT_PROJECTS,
    continueTitle: active?.title ?? "Your first milestone",
    continueSub: `${pb.role} track · ${items.length} steps`,
    continuePct: items.length ? Math.round((doneCount / items.length) * 100) : 0,
    interviewTitle: interview?.title ?? "Technical screen",
    stats: {
      lessons: items.filter((i) => i.type === "theory").length,
      projects: projectItems.length,
      hours: Math.round(items.reduce((s, i) => s + (i.estimated_hours || 0), 0)),
    },
  };
}

/* ================================================================== *
 *  MAIN COMPONENT
 * ================================================================== */

export default function DashboardView() {
  const { user, signOut, notifications, playbook, mentorSuggestion } = useLearningPlatform();
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [mobileNav, setMobileNav] = useState(false);

  const dyn = useMemo(() => (playbook ? deriveFromPlaybook(playbook) : null), [playbook]);
  const [plan, setPlan] = useState<PlanItem[]>(dyn?.plan ?? TODAY_PLAN);

  // When the AI curriculum arrives (or reloads from storage), refresh the plan.
  useEffect(() => {
    if (dyn) setPlan(dyn.plan);
  }, [dyn]);

  const firstName = user?.name?.split(" ")[0] || "Avyukt";
  const unread = notifications?.filter((n) => !n.read).length ?? 3;

  const togglePlan = (id: string) =>
    setPlan((p) => p.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));

  return (
    <div className="min-h-screen bg-slate-100 flex text-slate-900 font-sans">
      {/* ============ SIDEBAR ============ */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} signOut={signOut} firstName={firstName} />

      {/* ============ MOBILE SIDEBAR ============ */}
      <AnimatePresence>
        {mobileNav && (
          <>
            <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileNav(false)} />
            <motion.div
              initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0.12, duration: 0.4 }}
              className="fixed inset-y-0 left-0 z-50 md:hidden"
            >
              <Sidebar
                activeTab={activeTab}
                setActiveTab={(t) => { setActiveTab(t); setMobileNav(false); }}
                signOut={signOut}
                firstName={firstName}
                mobile
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ============ MAIN ============ */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-[68px] shrink-0 bg-white border-b border-slate-200 flex items-center gap-4 px-4 md:px-8">
          <button className="md:hidden p-2 -ml-2 text-slate-600" onClick={() => setMobileNav(true)}>
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 flex justify-center">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                placeholder="Search anything..."
                className="w-full bg-slate-100/80 rounded-xl py-2.5 pl-11 pr-14 text-sm text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-violet-200 transition"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-slate-400 bg-white border border-slate-200 rounded-md px-1.5 py-0.5">⌘K</span>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <button className="relative p-2 text-slate-500 hover:text-slate-800 transition">
              <Bell className="h-5 w-5" />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center">{unread}</span>
              )}
            </button>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-orange-500">
              <Flame className="h-5 w-5 fill-orange-500" />
              <span>12</span>
            </div>
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm ring-2 ring-white shadow">
              {firstName[0]}
            </div>
          </div>
        </header>

        {/* Scroll area */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === "home" && (
            <HomeTab
              firstName={firstName}
              plan={plan}
              togglePlan={togglePlan}
              data={dyn}
              isPersonalized={!!dyn}
              company={user?.targetCompany ?? "Google"}
              role={user?.targetRole ?? "Backend Engineer"}
              mentorText={mentorSuggestion}
            />
          )}
          {activeTab === "build" && <BuildTab />}
          {activeTab === "learn" && <LearnTab />}
          {(activeTab === "practice" || activeTab === "interview") && <PracticeTab />}
          {["career", "community", "mentor"].includes(activeTab) && (
            <Placeholder tab={NAV_ITEMS.find((n) => n.id === activeTab)!} />
          )}
        </main>
      </div>
    </div>
  );
}

/* ================================================================== *
 *  SIDEBAR
 * ================================================================== */

function Sidebar({
  activeTab, setActiveTab, signOut, firstName, mobile = false,
}: {
  activeTab: TabId;
  setActiveTab: (t: TabId) => void;
  signOut: () => void;
  firstName: string;
  mobile?: boolean;
}) {
  return (
    <aside className={`${mobile ? "flex" : "hidden md:flex"} w-64 shrink-0 bg-[#0c0c16] text-slate-300 flex-col h-screen sticky top-0`}>
      {/* Logo */}
      <div className="px-6 h-[68px] flex items-center gap-3 border-b border-white/5">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="leading-tight">
          <div className="font-display font-bold text-white text-[15px] tracking-tight">DIYA</div>
          <div className="text-[10px] text-slate-500 font-medium tracking-wide">Learning OS</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          const hasChevron = item.id === "learn" || item.id === "build";
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                active ? "bg-violet-600 text-white shadow-lg shadow-violet-600/20" : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span className="flex-1 text-left">{item.label}</span>
              {hasChevron && <ChevronDown className="h-4 w-4 opacity-60" />}
            </button>
          );
        })}
      </nav>

      {/* Current Goal */}
      <div className="px-4 pb-3">
        <div className="rounded-2xl bg-white/5 border border-white/5 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
              <Target className="h-3.5 w-3.5 text-violet-400" />
              Current Goal
            </div>
            <X className="h-3.5 w-3.5 text-slate-600" />
          </div>
          <div className="text-white font-semibold text-sm mb-1">Full Stack Developer</div>
          <div className="text-[11px] text-slate-500 mb-2">72% Completed</div>
          <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-400" style={{ width: "72%" }} />
          </div>
        </div>
      </div>

      {/* Profile */}
      <div className="px-4 pb-5">
        <div className="rounded-2xl bg-white/5 border border-white/5 p-3 flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">{firstName[0]}</div>
          <div className="min-w-0 flex-1">
            <div className="text-white text-[13px] font-semibold truncate">{firstName} Singh</div>
            <div className="text-[10px] text-slate-500">Level 12 · 2,450 / 5,000 XP</div>
            <div className="h-1 mt-1.5 rounded-full bg-white/10 overflow-hidden">
              <div className="h-full rounded-full bg-violet-500" style={{ width: "49%" }} />
            </div>
          </div>
          <button onClick={signOut} title="Sign out" className="text-slate-600 hover:text-red-400 transition">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

/* ================================================================== *
 *  HOME TAB  (the hero dashboard)
 * ================================================================== */

function HomeTab({
  firstName, plan, togglePlan, data, isPersonalized, company, role, mentorText,
}: {
  firstName: string;
  plan: PlanItem[];
  togglePlan: (id: string) => void;
  data: DerivedHome | null;
  isPersonalized: boolean;
  company: string;
  role: string;
  mentorText: string;
}) {
  const projects = data?.projects ?? RECENT_PROJECTS;
  const stats = data?.stats ?? { lessons: 12, projects: 8, hours: 26 };
  const continueTitle = data?.continueTitle ?? "Building a SaaS Dashboard with Next.js";
  const continueSub = data?.continueSub ?? "Chapter 6 · 45 min left";
  const continuePct = data?.continuePct ?? 67;
  const interviewTitle = data?.interviewTitle ?? "Frontend Developer";
  const mentor = mentorText || "Based on your performance, I recommend focusing on System Design next.";

  return (
    <div className="p-4 md:p-8 max-w-[1400px]">
      {/* Greeting */}
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="font-display text-2xl md:text-[28px] font-bold tracking-tight text-slate-900">
            Good Morning, {firstName} <span className="inline-block">👋</span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {isPersonalized ? `Your AI-generated ${role} roadmap is ready.` : "Ready to continue your journey?"}
          </p>
        </div>
        <button className="hidden sm:inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-violet-600/25 hover:opacity-95 transition">
          <Sparkles className="h-4 w-4" />
          AI Mentor
          <ChevronDown className="h-4 w-4 opacity-80" />
        </button>
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* Continue Learning */}
        <Card className="p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[13px] font-semibold text-slate-700">Continue Learning</span>
            <ChevronDown className="h-4 w-4 text-slate-400" />
          </div>
          <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
            {isPersonalized ? "Up next in your roadmap" : "Next: React Server Components"} <ChevronDown className="h-3 w-3" />
          </div>
          <h3 className="font-display text-xl font-bold text-slate-900 leading-snug mb-3">
            {continueTitle}
          </h3>
          <div className="text-[12px] text-slate-400 mb-2">{continueSub}</div>
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{ width: `${continuePct}%` }} />
            </div>
            <span className="text-[12px] font-semibold text-slate-500">{continuePct}%</span>
          </div>
          <button className="mt-auto inline-flex items-center justify-between gap-2 bg-slate-900 text-white text-sm font-semibold pl-5 pr-3 py-2.5 rounded-xl hover:bg-slate-800 transition w-full">
            <span>Resume Lesson</span>
            <span className="h-7 w-7 rounded-lg bg-white/15 flex items-center justify-center">
              <Play className="h-3.5 w-3.5 fill-white" />
            </span>
          </button>
        </Card>

        {/* Weekly Progress */}
        <Card className="p-6">
          <div className="text-[13px] font-semibold text-slate-700 mb-4">Weekly Progress</div>
          <div className="grid grid-cols-3 gap-2 mb-5">
            {[
              { n: String(stats.lessons), l: "Lessons" },
              { n: String(stats.projects), l: "Projects" },
              { n: String(stats.hours), l: "Hours" },
            ].map((s) => (
              <div key={s.l}>
                <div className="font-display text-2xl font-bold text-slate-900">{s.n}</div>
                <div className="text-[11px] text-slate-400">{s.l}</div>
              </div>
            ))}
          </div>
          <div className="flex items-end justify-between gap-2 h-24">
            {WEEKLY.map((d, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full h-20 flex items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${d.v}%` }}
                    transition={{ delay: i * 0.05 }}
                    className={`w-full rounded-md ${d.hot ? "bg-gradient-to-t from-violet-600 to-indigo-400" : "bg-slate-200"}`}
                  />
                </div>
                <span className={`text-[10px] font-medium ${d.hot ? "text-violet-600" : "text-slate-400"}`}>{d.day}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* AI Mentor Suggestion */}
        <Card className="p-6 relative overflow-hidden flex flex-col">
          <div className="text-[13px] font-semibold text-slate-700 mb-3">AI Mentor Suggestion</div>
          <div className="flex items-start gap-3">
            <p className="text-sm text-slate-500 leading-relaxed max-w-[62%] line-clamp-5">
              {mentor}
            </p>
            <RobotMascot className="absolute -right-2 top-8 w-32 h-32" />
          </div>
          <button className="mt-auto pt-6 self-start">
            <span className="inline-flex items-center gap-2 border border-slate-200 rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition">
              Explore Roadmap
            </span>
          </button>
        </Card>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
        {/* Today's Plan */}
        <Card className="p-6">
          <div className="text-[13px] font-semibold text-slate-700 mb-4">Today&apos;s Plan</div>
          <div className="space-y-1">
            {plan.map((item) => (
              <button
                key={item.id}
                onClick={() => togglePlan(item.id)}
                className="w-full flex items-center gap-3 py-2.5 text-left group"
              >
                {item.done ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 fill-emerald-500/10" />
                ) : (
                  <Circle className="h-5 w-5 text-slate-300 shrink-0 group-hover:text-violet-400 transition" />
                )}
                <span className={`flex-1 text-sm ${item.done ? "text-slate-400 line-through" : "text-slate-700"}`}>{item.title}</span>
                <span className="text-[12px] text-slate-400 font-medium">{item.time}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Recent Projects */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[13px] font-semibold text-slate-700">Recent Projects</span>
            <button className="text-[12px] font-semibold text-violet-600 hover:text-violet-700">View all</button>
          </div>
          <div className="space-y-4">
            {projects.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <div className={`h-9 w-9 rounded-lg ${p.badgeBg} text-white flex items-center justify-center text-[11px] font-bold shrink-0`}>{p.badge}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-slate-800 truncate">{p.title}</div>
                  <div className="text-[11px] text-slate-400 truncate">{p.stack}</div>
                </div>
                <div className="flex items-center gap-2 w-24 shrink-0">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full rounded-full ${toneBar[p.tone]}`} style={{ width: `${p.pct}%` }} />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 w-8 text-right">{p.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Interview */}
        <Card className="p-6 flex flex-col">
          <div className="text-[13px] font-semibold text-slate-700 mb-4">Upcoming Interview</div>
          <div className="flex items-center gap-3 mb-4">
            <div className="h-11 w-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-sm">
              <GoogleG />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">{company}</div>
              <div className="text-[12px] text-slate-500">{role}</div>
            </div>
          </div>
          <div className="text-[12px] text-slate-400 mb-4">{isPersonalized ? interviewTitle : "in 2 days · 10:00 AM"}</div>
          <button className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold py-2.5 rounded-xl transition mb-4">Start Practice</button>
          <div className="flex items-center gap-2 mt-auto">
            <div className="flex -space-x-2">
              {["bg-indigo-400", "bg-pink-400", "bg-emerald-400"].map((c, i) => (
                <div key={i} className={`h-6 w-6 rounded-full ${c} border-2 border-white`} />
              ))}
            </div>
            <span className="text-[11px] text-slate-400">+12 practicing</span>
          </div>
        </Card>
      </div>

      {/* Feature strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 border-t border-slate-200 pt-7">
        {FEATURES.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="space-y-2">
              <div className="h-9 w-9 rounded-xl bg-violet-50 flex items-center justify-center">
                <Icon className="h-[18px] w-[18px] text-violet-600" />
              </div>
              <div className="text-[13px] font-bold text-slate-800">{f.title}</div>
              <p className="text-[11px] text-slate-400 leading-relaxed whitespace-pre-line">{f.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

/* ================================================================== *
 *  BUILD TAB  (Code Editor)
 * ================================================================== */

const FILE_TREE = [
  { name: "src", type: "folder", depth: 0, open: true },
  { name: "components", type: "folder", depth: 1, open: true },
  { name: "auth", type: "folder", depth: 2 },
  { name: "ui", type: "folder", depth: 2 },
  { name: "pages", type: "folder", depth: 1 },
  { name: "api", type: "folder", depth: 1 },
  { name: "lib", type: "folder", depth: 1 },
  { name: ".env.local", type: "file", depth: 0 },
  { name: "next.config.js", type: "file", depth: 0 },
  { name: "package.json", type: "file", depth: 0 },
];

const CODE_LINES: { n: number; t: React.ReactNode }[] = [
  { n: 1, t: <><span className="text-fuchsia-400">import</span> {"{ NextRequest, NextResponse }"} <span className="text-fuchsia-400">from</span> <span className="text-emerald-400">&apos;next/server&apos;</span></> },
  { n: 2, t: <>&nbsp;</> },
  { n: 3, t: <><span className="text-fuchsia-400">export async function</span> <span className="text-sky-400">POST</span>(req: NextRequest) {"{"}</> },
  { n: 4, t: <>&nbsp;&nbsp;<span className="text-fuchsia-400">const</span> {"{ email, password }"} = <span className="text-fuchsia-400">await</span> req.json()</> },
  { n: 5, t: <>&nbsp;&nbsp;<span className="text-fuchsia-400">const</span> user = <span className="text-fuchsia-400">await</span> <span className="text-sky-400">getUserByEmail</span>(email)</> },
  { n: 6, t: <>&nbsp;</> },
  { n: 7, t: <>&nbsp;&nbsp;<span className="text-fuchsia-400">if</span> (!user || !user.password) {"{"}</> },
  { n: 8, t: <>&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-fuchsia-400">return</span> NextResponse.<span className="text-sky-400">json</span>(</> },
  { n: 9, t: <>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"{ error: "}<span className="text-emerald-400">&apos;Invalid credentials&apos;</span>{" },"}</> },
  { n: 10, t: <>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"{ status: "}<span className="text-orange-400">401</span>{" }"}</> },
  { n: 11, t: <>&nbsp;&nbsp;&nbsp;&nbsp;)</> },
  { n: 12, t: <>&nbsp;&nbsp;{"}"}</> },
  { n: 13, t: <>&nbsp;</> },
  { n: 14, t: <>&nbsp;&nbsp;<span className="text-fuchsia-400">const</span> isValid = <span className="text-fuchsia-400">await</span> <span className="text-sky-400">verify</span>(password, user.password)</> },
  { n: 15, t: <>&nbsp;</> },
  { n: 16, t: <>&nbsp;&nbsp;<span className="text-fuchsia-400">if</span> (!isValid) {"{"}</> },
  { n: 17, t: <>&nbsp;&nbsp;&nbsp;&nbsp;<span className="text-fuchsia-400">return</span> NextResponse.<span className="text-sky-400">json</span>(</> },
  { n: 18, t: <>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"{ error: "}<span className="text-emerald-400">&apos;Invalid credentials&apos;</span>{" },"}</> },
  { n: 19, t: <>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"{ status: "}<span className="text-orange-400">401</span>{" }"}</> },
  { n: 20, t: <>&nbsp;&nbsp;&nbsp;&nbsp;)</> },
  { n: 21, t: <>&nbsp;&nbsp;{"}"}</> },
  { n: 22, t: <>{"}"}</> },
];

const REVIEW_ISSUES = [
  { tag: "Bug", tone: "text-red-500", title: "Password comparison is not secure. Use bcrypt compare function." },
  { tag: "Performance", tone: "text-amber-500", title: "Consider indexing email field in your database for faster queries." },
  { tag: "Suggestion", tone: "text-violet-500", title: "Add rate limiting to prevent brute force attacks." },
];

function BuildTab() {
  return (
    <div className="p-4 md:p-6">
      <div className="rounded-2xl overflow-hidden bg-[#0d0d16] border border-slate-800 shadow-xl">
        {/* editor top bar */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-[#12121f] border-b border-slate-800">
          <span className="text-slate-300 text-sm font-semibold">Build — Code Editor</span>
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
              <Play className="h-3 w-3 fill-white" /> Run
            </button>
            <button className="inline-flex items-center gap-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
              <Rocket className="h-3 w-3" /> Deploy
            </button>
            <div className="flex items-center gap-2 text-slate-500 pl-2">
              <Camera className="h-4 w-4" /><Search className="h-4 w-4" /><Maximize2 className="h-4 w-4" /><MoreHorizontal className="h-4 w-4" />
            </div>
          </div>
        </div>

        <div className="flex h-[560px]">
          {/* file tree */}
          <div className="w-52 shrink-0 bg-[#0b0b13] border-r border-slate-800 py-3 overflow-y-auto">
            <div className="px-4 text-[10px] font-semibold tracking-widest text-slate-500 mb-2">EXPLORER</div>
            {FILE_TREE.map((f, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 py-1 text-[13px] text-slate-400 hover:text-slate-200 hover:bg-white/5 cursor-pointer"
                style={{ paddingLeft: 16 + f.depth * 12, paddingRight: 16 }}
              >
                {f.type === "folder" ? (
                  <ChevronRight className={`h-3 w-3 ${f.open ? "rotate-90" : ""}`} />
                ) : (
                  <span className="w-3" />
                )}
                <span className={f.name === "auth" ? "text-slate-200" : ""}>{f.name}</span>
              </div>
            ))}
          </div>

          {/* editor */}
          <div className="flex-1 flex flex-col min-w-0 bg-[#0d0d16]">
            <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-800 bg-[#0b0b13]">
              <span className="inline-flex items-center gap-2 bg-[#1a1a2b] text-slate-200 text-xs px-3 py-1.5 rounded-md">
                auth.ts <X className="h-3 w-3 text-slate-500" />
              </span>
            </div>
            <div className="flex-1 overflow-auto font-mono text-[12.5px] leading-6 py-3">
              {CODE_LINES.map((l) => (
                <div key={l.n} className="flex hover:bg-white/[0.02] px-2">
                  <span className="w-8 shrink-0 text-right pr-3 text-slate-600 select-none">{l.n}</span>
                  <span className="text-slate-300 whitespace-pre">{l.t}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 px-4 py-1.5 border-t border-slate-800 bg-[#0b0b13] text-[11px] text-slate-500 font-mono">
              <span>Ln 23, Col 1</span><span>Spaces: 2</span><span>UTF-8</span><span className="ml-auto">TypeScript</span>
            </div>
          </div>

          {/* AI reviewer */}
          <div className="w-72 shrink-0 bg-[#0f0f1c] border-l border-slate-800 flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
              <span className="text-slate-200 text-sm font-semibold">AI Reviewer</span>
              <X className="h-4 w-4 text-slate-500" />
            </div>
            <div className="px-4 py-3 text-[11px] font-semibold text-red-400">2 Issues Found</div>
            <div className="flex-1 overflow-y-auto px-4 space-y-3">
              {REVIEW_ISSUES.map((iss, i) => (
                <div key={i} className="rounded-xl bg-[#16162a] border border-slate-800 p-3">
                  <div className={`text-[11px] font-bold mb-1 flex items-center gap-1 ${iss.tone}`}>● {iss.tag}</div>
                  <p className="text-[12px] text-slate-400 leading-snug">{iss.title}</p>
                </div>
              ))}
            </div>
            <div className="p-4">
              <button className="w-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold py-2.5 rounded-xl transition">Apply Fix</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== *
 *  LEARN TAB  (Theory & Notes)
 * ================================================================== */

const LEARN_TREE = ["Introduction", "JSX Fundamentals", "Components", "Props & State", "Event Handling", "Conditional Rendering", "Lists & Keys", "Forms", "Hooks Introduction", "useState", "useEffect", "Custom Hooks"];

function LearnTab() {
  const active = "Hooks Introduction";
  return (
    <div className="p-4 md:p-6">
      <Card className="overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <span className="text-slate-800 font-semibold">Learn — Theory &amp; Notes</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
          {/* tree */}
          <div className="lg:col-span-3 border-r border-slate-200 p-4 overflow-y-auto">
            <div className="text-[13px] font-bold text-slate-800 mb-3">React Basics</div>
            <div className="space-y-0.5">
              {LEARN_TREE.map((t) => (
                <button
                  key={t}
                  className={`w-full flex items-center gap-2 text-left text-[13px] px-2 py-1.5 rounded-lg transition ${
                    t === active ? "bg-violet-50 text-violet-700 font-semibold" : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <ChevronRight className="h-3 w-3 opacity-50" />
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* article */}
          <div className="lg:col-span-6 border-r border-slate-200 p-6 overflow-y-auto">
            <h2 className="font-display text-xl font-bold text-slate-900 mb-3">Hooks Introduction</h2>
            <p className="text-sm text-slate-500 leading-relaxed mb-5">
              Hooks let you use state and other React features without writing a class.
            </p>
            <div className="text-sm font-semibold text-slate-800 mb-1">Example: useState</div>
            <p className="text-sm text-slate-500 leading-relaxed mb-5">
              useState is a Hook that lets you add React state to function components.
            </p>
            <div className="flex gap-4 border-b border-slate-200 mb-4 text-sm">
              <button className="pb-2 border-b-2 border-violet-600 text-violet-700 font-semibold">Code</button>
              <button className="pb-2 text-slate-400">Diagram</button>
            </div>
            <div className="rounded-xl bg-[#0d0d16] p-4 font-mono text-[12.5px] leading-6 text-slate-300 overflow-x-auto">
              <div><span className="text-fuchsia-400">import</span> {"{ useState }"} <span className="text-fuchsia-400">from</span> <span className="text-emerald-400">&apos;react&apos;</span></div>
              <div>&nbsp;</div>
              <div><span className="text-fuchsia-400">function</span> <span className="text-sky-400">Counter</span>() {"{"}</div>
              <div>&nbsp;&nbsp;<span className="text-fuchsia-400">const</span> [count, setCount] = <span className="text-sky-400">useState</span>(<span className="text-orange-400">0</span>)</div>
              <div>&nbsp;&nbsp;<span className="text-fuchsia-400">return</span> (</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;{"<div>"}</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"<h1>{count}</h1>"}</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"<button onClick={() => setCount(count + 1)}>"}</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Increment</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{"</button>"}</div>
              <div>&nbsp;&nbsp;&nbsp;&nbsp;{"</div>"}</div>
              <div>&nbsp;&nbsp;)</div>
              <div>{"}"}</div>
            </div>
          </div>

          {/* AI tutor */}
          <div className="lg:col-span-3 p-4 flex flex-col bg-slate-50/50">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-semibold text-slate-800 flex items-center gap-1.5"><Bot className="h-4 w-4 text-violet-600" /> AI Tutor</span>
              <X className="h-4 w-4 text-slate-400" />
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto">
              <div className="flex gap-2 justify-end">
                <div className="bg-violet-600 text-white text-[12px] rounded-2xl rounded-tr-sm px-3 py-2 max-w-[80%]">
                  Explain <code className="bg-white/20 px-1 rounded">useEffect</code> with an example
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-3 py-2 text-[12px] text-slate-600 max-w-[85%]">
                useEffect lets you run side effects in function components.
                <div className="mt-2 font-semibold text-slate-700">Example: Fetch Data</div>
                <button className="mt-2 text-[11px] text-violet-600 font-semibold">▸ Show Example</button>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl px-3 py-3 flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-violet-500" />
                <div className="flex-1 flex items-center gap-0.5 h-6">
                  {Array.from({ length: 22 }).map((_, i) => (
                    <div key={i} className="flex-1 bg-violet-300 rounded-full" style={{ height: `${20 + Math.abs(Math.sin(i)) * 60}%` }} />
                  ))}
                </div>
                <Mic className="h-4 w-4 text-violet-500" />
              </div>
            </div>
            <div className="mt-3 relative">
              <input placeholder="Ask anything..." className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-3 pr-10 text-[13px] outline-none focus:ring-2 focus:ring-violet-200" />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 text-violet-600"><ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

/* ================================================================== *
 *  PRACTICE TAB  (AI Interview / Voice)
 * ================================================================== */

const INTERVIEW_STAGES = [
  { name: "Introduction", time: "2 min", state: "done" },
  { name: "React Basics", time: "8 min", state: "done" },
  { name: "Component Lifecycle", time: "6 min", state: "done" },
  { name: "Reconciliation", time: "Current", state: "current" },
  { name: "State Management", time: "", state: "todo" },
  { name: "System Design", time: "", state: "todo" },
];

const FEEDBACK = [
  { label: "Clarity", v: 4.5, tone: "bg-emerald-500" },
  { label: "Confidence", v: 4.0, tone: "bg-emerald-500" },
  { label: "Technical Depth", v: 4.2, tone: "bg-amber-500" },
];

function PracticeTab() {
  return (
    <div className="p-4 md:p-6">
      <div className="rounded-2xl overflow-hidden bg-[#0d0d16] border border-slate-800 shadow-xl">
        <div className="px-5 py-3 border-b border-slate-800">
          <span className="text-slate-200 font-semibold text-sm">Practice — AI Interview (Voice)</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 min-h-[560px]">
          {/* stage */}
          <div className="lg:col-span-2 p-6 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800 relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-lg bg-white flex items-center justify-center"><GoogleG /></div>
                <div>
                  <div className="text-slate-100 text-sm font-bold">Google</div>
                  <div className="text-slate-500 text-[11px]">Frontend Developer</div>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-red-400 text-sm font-mono font-semibold">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" /> 24:36
              </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center gap-8 py-10">
              <RobotMascot className="w-40 h-40" />
              <p className="text-slate-200 text-lg font-medium text-center max-w-sm">
                Can you walk me through how React&apos;s reconciliation algorithm works?
              </p>
            </div>

            <div className="flex items-center justify-center gap-4">
              <div className="flex flex-col items-center gap-1.5">
                <button className="h-12 w-12 rounded-full bg-[#1a1a2b] hover:bg-[#22223a] flex items-center justify-center text-slate-300 transition"><Mic className="h-5 w-5" /></button>
                <span className="text-[10px] text-slate-500">Mute</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <button className="h-14 w-14 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white transition"><PhoneOff className="h-6 w-6" /></button>
                <span className="text-[10px] text-slate-500">End Call</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <button className="h-12 w-12 rounded-full bg-[#1a1a2b] hover:bg-[#22223a] flex items-center justify-center text-slate-300 transition"><StickyNote className="h-5 w-5" /></button>
                <span className="text-[10px] text-slate-500">Notes</span>
              </div>
            </div>
          </div>

          {/* side panel */}
          <div className="p-5 overflow-y-auto">
            <div className="text-slate-200 text-sm font-semibold mb-4">Interview Progress</div>
            <div className="space-y-3 mb-6">
              {INTERVIEW_STAGES.map((s) => (
                <div key={s.name} className="flex items-center gap-2.5">
                  {s.state === "done" ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  ) : s.state === "current" ? (
                    <span className="h-4 w-4 rounded-full border-2 border-violet-500 shrink-0 flex items-center justify-center"><span className="h-1.5 w-1.5 rounded-full bg-violet-500" /></span>
                  ) : (
                    <Circle className="h-4 w-4 text-slate-700 shrink-0" />
                  )}
                  <span className={`flex-1 text-[13px] ${s.state === "todo" ? "text-slate-600" : "text-slate-300"} ${s.state === "current" ? "font-semibold text-violet-300" : ""}`}>{s.name}</span>
                  <span className={`text-[11px] ${s.state === "current" ? "text-violet-400" : "text-slate-600"}`}>{s.time}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-800 pt-5">
              <div className="text-slate-200 text-sm font-semibold mb-4">Live Feedback</div>
              <div className="space-y-3">
                {FEEDBACK.map((f) => (
                  <div key={f.label}>
                    <div className="flex items-center justify-between text-[12px] mb-1">
                      <span className="text-slate-400">{f.label}</span>
                      <span className="text-slate-300 font-semibold">{f.v.toFixed(1)}/5</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className={`h-full rounded-full ${f.tone}`} style={{ width: `${(f.v / 5) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-800">
                <span className="text-slate-400 text-[13px]">Overall Score</span>
                <span className="text-amber-400 font-bold flex items-center gap-1">★ 4.3/5</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================================================================== *
 *  PLACEHOLDER (Career / Community / Mentor)
 * ================================================================== */

function Placeholder({ tab }: { tab: (typeof NAV_ITEMS)[number] }) {
  const Icon = tab.icon;
  return (
    <div className="p-8">
      <div className="max-w-md mx-auto mt-20 text-center">
        <div className="h-16 w-16 rounded-2xl bg-violet-50 flex items-center justify-center mx-auto mb-5">
          <Icon className="h-8 w-8 text-violet-600" />
        </div>
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">{tab.label}</h2>
        <p className="text-slate-500 text-sm">This screen is part of the DIYA Learning OS roadmap and is coming next.</p>
      </div>
    </div>
  );
}
