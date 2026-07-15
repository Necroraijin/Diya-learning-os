"use client";

import React from "react";
import { motion } from "motion/react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import RobotMascot from "./RobotMascot";
import {
  Sparkles, ArrowRight, Code2, Mic, BookOpen, Briefcase, Users, Rocket,
  Bot, Play, CheckCircle2, ChevronRight,
} from "lucide-react";

const FEATURES = [
  { title: "AI That Knows You", desc: "Learns your strengths, weaknesses and adapts.", icon: Sparkles },
  { title: "Build Real Projects", desc: "Industry level projects from big tech companies.", icon: Code2 },
  { title: "AI Code Reviewer", desc: "Real-time feedback, just like a senior dev.", icon: CheckCircle2 },
  { title: "1:1 AI Interview", desc: "Practice with GPT like a real interviewer.", icon: Mic },
  { title: "Career OS", desc: "Resume, portfolio, jobs, all in one place.", icon: Users },
  { title: "Progress Tracking", desc: "Beautiful analytics to show your growth.", icon: Rocket },
];

const PILLARS = [
  { icon: Bot, title: "Proactive AI Mentor", desc: "A persistent mentor that profiles you, plans your roadmap, and nudges you when you're stuck — never generic, always yours." },
  { icon: Code2, title: "AI-Reviewed Coding", desc: "Build production projects in-browser while the AI flags mistakes and explains why, the moment you write them." },
  { icon: BookOpen, title: "Just-in-Time Theory", desc: "Job-mapped reading delivered exactly when a project needs it — not a front-loaded syllabus you'll forget." },
  { icon: Mic, title: "Voice Mock Interviews", desc: "Live 1:1 AI interviews that grill you like a real loop, then score your readiness for the role." },
];

export default function LandingView() {
  const { setView } = useLearningPlatform();

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans overflow-x-hidden">
      {/* ================= NAV ================= */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-display font-bold text-slate-900 text-[15px] tracking-tight">DIYA</div>
              <div className="text-[10px] text-slate-400 font-medium tracking-wide">Learning OS</div>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button onClick={() => setView("auth")} className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition px-3 py-2">
              Sign In
            </button>
            <button onClick={() => setView("auth")} className="text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition px-4 py-2 rounded-xl shadow-lg shadow-violet-600/20">
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="relative">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(139,92,246,0.12),transparent)]" />
        <div className="max-w-6xl mx-auto px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-14 items-center">
          {/* copy */}
          <div>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 bg-violet-50 border border-violet-100 text-violet-700 rounded-full px-3.5 py-1.5 text-xs font-semibold mb-6">
              <Sparkles className="h-3.5 w-3.5" /> Your AI-powered path to a big-tech job
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="font-display text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.08] text-slate-900">
              Don&apos;t watch courses.{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-indigo-500">Build, get corrected, get hired.</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="text-slate-500 text-lg leading-relaxed mt-5 max-w-xl">
              DIYA is a job-readiness platform, not a course. A proactive AI mentor builds real projects with you, reviews your code in real time, and interviews you until you&apos;re demonstrably ready.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
              className="flex flex-col sm:flex-row gap-3 mt-8">
              <button onClick={() => setView("auth")}
                className="group inline-flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white font-semibold px-7 py-3.5 rounded-xl shadow-lg shadow-violet-600/25 transition">
                Start for free <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition" />
              </button>
              <a href="#features"
                className="inline-flex items-center justify-center gap-2 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold px-6 py-3.5 rounded-xl transition">
                See how it works
              </a>
            </motion.div>
            <div className="flex items-center gap-6 mt-9">
              {[
                { n: "4", l: "AI agents" },
                { n: "Real", l: "projects" },
                { n: "∞", l: "mock interviews" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="font-display text-xl font-bold text-slate-900">{s.n}</div>
                  <div className="text-xs text-slate-400">{s.l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* product preview */}
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
            className="relative">
            <div className="absolute -top-6 -right-4 w-40 h-40 bg-violet-400/20 blur-3xl rounded-full -z-10" />
            <div className="rounded-3xl bg-[#0c0c16] p-5 shadow-2xl border border-slate-800">
              {/* fake window bar */}
              <div className="flex items-center gap-1.5 mb-4">
                <span className="h-3 w-3 rounded-full bg-red-400/80" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
                <span className="ml-auto text-[10px] text-slate-500 font-mono">diya · dashboard</span>
              </div>
              {/* continue learning */}
              <div className="rounded-2xl bg-white p-4 mb-3">
                <div className="text-[11px] text-slate-400 mb-1">Continue Learning</div>
                <div className="font-display font-bold text-slate-900 text-sm mb-2">Building a SaaS Dashboard with Next.js</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[67%] rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">67%</span>
                </div>
              </div>
              {/* mentor bubble + robot */}
              <div className="rounded-2xl bg-white p-4 flex items-center gap-3 relative overflow-hidden">
                <p className="text-[12px] text-slate-500 leading-relaxed max-w-[62%]">
                  Nice ring structure! Add <span className="font-semibold text-slate-700">virtual nodes</span> to flatten key distribution — a classic interview probe.
                </p>
                <RobotMascot className="absolute -right-2 -bottom-3 w-24 h-24" />
              </div>
              {/* controls */}
              <div className="flex items-center gap-2 mt-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white bg-violet-600 px-3 py-1.5 rounded-lg">
                  <Play className="h-3 w-3 fill-white" /> Run tests
                </span>
                <span className="text-[11px] text-emerald-400 font-mono">✓ 4/4 passed</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ================= FEATURE STRIP ================= */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-14 border-t border-slate-100">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="space-y-2">
                <div className="h-10 w-10 rounded-xl bg-violet-50 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-violet-600" />
                </div>
                <div className="text-[13px] font-bold text-slate-800">{f.title}</div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= PILLARS ================= */}
      <section className="bg-slate-50 border-y border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">One system. Four surfaces.</h2>
            <p className="text-slate-500 mt-3">The gap between graduates and hireable engineers isn&apos;t knowledge — it&apos;s applied, project-proven, interview-tested skill. DIYA closes it.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="bg-white rounded-2xl border border-slate-200/80 p-6 flex gap-4 hover:shadow-md transition">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 mb-1">{p.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{p.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-14 text-center relative overflow-hidden">
          <RobotMascot className="absolute right-6 bottom-0 w-36 h-36 opacity-90 hidden sm:block" />
          <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight">Become the candidate they pick.</h2>
          <p className="text-violet-100 mt-3 max-w-xl mx-auto">Build the projects, get corrected in real time, and get interviewed until you&apos;re ready — with proof.</p>
          <button onClick={() => setView("auth")}
            className="mt-8 inline-flex items-center gap-2 bg-white text-violet-700 font-semibold px-7 py-3.5 rounded-xl shadow-lg hover:bg-violet-50 transition">
            Start your roadmap <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-semibold text-slate-600">DIYA Learning OS</span>
          </div>
          <span>© 2026 Noiier Technologies. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
