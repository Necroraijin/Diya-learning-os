"use client";

import React, { useState, useEffect } from "react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import { COMPANY_THEMES } from "../lib/mockData";
import { TargetCompany } from "../lib/types";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  LineChart, Line, CartesianGrid, PieChart, Pie, Cell 
} from "recharts";
import { 
  Trophy, TrendingUp, Calendar, Target, 
  ArrowRight, Users, CheckSquare, Sparkles, Send 
} from "lucide-react";
import { motion } from "motion/react";

export default function AnalyticsTab() {
  const { user, lessons, projects, sendChatMessage, setSubView } = useLearningPlatform();
  const [mounted, setMounted] = useState<boolean>(false);
  const [userUpdateText, setUserUpdateText] = useState<string>("");
  const [peerUpdates, setPeerUpdates] = useState([
    { name: "Alex Rivera", company: "Google" as TargetCompany, action: "just completed GFS Architecture Quiz", time: "5m ago" },
    { name: "Sophia Martinez", company: "Meta" as TargetCompany, action: "submitted newsfeed rank code", time: "12m ago" },
    { name: "Yuki Tanaka", company: "Stripe" as TargetCompany, action: "matched with Derek Wu (Stripe Mentor)", time: "1h ago" },
  ]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (!user) return null;

  const totalLessons = lessons.length;
  const completedLessonsCount = user.completedLessons.length;
  const lessonCompletionPct = Math.round((completedLessonsCount / totalLessons) * 100) || 0;

  const totalProjects = projects.length;
  const completedProjectsCount = user.completedProjects.length;
  const projectCompletionPct = Math.round((completedProjectsCount / totalProjects) * 100) || 0;

  // Recharts datasets
  const xpTrendData = [
    { day: "Mon", XP: 50 },
    { day: "Tue", XP: 120 },
    { day: "Wed", XP: 150 },
    { day: "Thu", XP: user.xp > 250 ? 250 : user.xp },
  ];

  const syllabusDistribution = [
    { name: "Completed", value: completedLessonsCount + completedProjectsCount || 1, color: "#581c87" },
    { name: "Remaining", value: (totalLessons + totalProjects) - (completedLessonsCount + completedProjectsCount) || 5, color: "#cbd5e1" },
  ];

  const handlePostUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userUpdateText.trim()) return;

    const newUpdate = {
      name: user.name,
      company: user.targetCompany,
      action: userUpdateText,
      time: "Just now",
    };

    setPeerUpdates([newUpdate, ...peerUpdates]);
    setUserUpdateText("");
  };

  const currentTheme = COMPANY_THEMES[user.targetCompany];

  return (
    <div id="analytics_tab_container" className="space-y-8 font-sans">
      
      {/* Target Placement banner */}
      <div className="bg-gradient-to-r from-brand-purple to-indigo-900 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-6 opacity-10">
          <Target className="h-60 w-60 text-white" />
        </div>
        
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-4">
            <div className="inline-flex items-center space-x-1.5 bg-violet-850/60 border border-violet-850 rounded-full px-3.5 py-1 text-xs font-mono tracking-wider font-semibold">
              <Sparkles className="h-3 w-3 text-brand-accent-light" />
              <span>ACTIVE ADMISSION PATHWAY</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl md:text-4xl leading-tight tracking-tight">
              Target Destination: {user.targetCompany}
            </h2>
            <p className="text-violet-200 text-sm md:text-base leading-relaxed max-w-xl">
              Currently preparing for the <span className="text-white font-bold">{user.targetRole}</span> role at the <span className="text-white font-bold">{user.skillLevel}</span> bracket. Your AI syllabus has been optimized.
            </p>
          </div>
          
          <div className="md:col-span-4 bg-slate-950/40 border border-violet-800/40 rounded-2xl p-5 text-center shrink-0">
            <div className="font-mono text-xs font-semibold text-violet-300 uppercase tracking-widest">Syllabus Complete</div>
            <div className="font-display font-extrabold text-4xl mt-1 text-white">{lessonCompletionPct}%</div>
            <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-brand-accent-light h-full rounded-full transition-all duration-500" style={{ width: `${lessonCompletionPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Grid of progress stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="text-slate-400 text-xs font-mono font-bold tracking-widest uppercase">Quizzes Completed</div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-900">{completedLessonsCount} / {totalLessons}</div>
            <div className="text-xs font-semibold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full">{Math.round((completedLessonsCount / totalLessons) * 100) || 0}%</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="text-slate-400 text-xs font-mono font-bold tracking-widest uppercase">Coding Challenges</div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-900">{completedProjectsCount} / {totalProjects}</div>
            <div className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">{Math.round((completedProjectsCount / totalProjects) * 100) || 0}%</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="text-slate-400 text-xs font-mono font-bold tracking-widest uppercase">Streak Multiplier</div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-900">{user.streak} Days</div>
            <div className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">ACTIVE</div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="text-slate-400 text-xs font-mono font-bold tracking-widest uppercase">ATS Resume Status</div>
          <div className="flex items-baseline justify-between">
            <div className="text-3xl font-extrabold text-slate-900">88 / 100</div>
            <button onClick={() => setSubView("profile")} className="text-xs font-bold text-brand-accent hover:underline">Improve →</button>
          </div>
        </div>
      </div>

      {/* Main Analytics Charts and Tasks Block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Recharts Analytics Charts (Lg-span-8) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-brand-purple" />
              <span>XP Gains & Commitment Velocity</span>
            </h3>
            <span className="text-xs font-mono font-bold text-slate-400 tracking-wider">DAILY INTERVALS</span>
          </div>

          {mounted ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Trend line chart */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-500">Practice Hour Growth Curve</div>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={xpTrendData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="XP" 
                        stroke="#581c87" 
                        strokeWidth={3} 
                        activeDot={{ r: 8 }} 
                        dot={{ r: 4, stroke: "#581c87", strokeWidth: 2, fill: "#fff" }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Distribution chart */}
              <div className="space-y-2 flex flex-col items-center">
                <div className="text-xs font-bold text-slate-500 text-center w-full">Syllabus Completion Mix</div>
                <div className="h-44 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={syllabusDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {syllabusDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute text-center space-y-0.5">
                    <div className="text-2xl font-extrabold text-slate-900">
                      {completedLessonsCount + completedProjectsCount}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-semibold">Units Done</div>
                  </div>
                </div>

                <div className="flex space-x-6 text-xs mt-2">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded bg-brand-purple" />
                    <span className="text-slate-600 font-medium">Completed</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded bg-slate-300" />
                    <span className="text-slate-600 font-medium">Remaining</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-slate-400 text-sm font-mono">
              Loading interactive charts...
            </div>
          )}
        </div>

        {/* Task Deadlines & Milestones (Lg-span-4) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-brand-purple" />
              <span>Upcoming Milestones</span>
            </h3>
          </div>

          <div className="space-y-4">
            {/* Project task */}
            <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 flex items-start space-x-3.5">
              <div className="p-2 bg-amber-500/10 text-amber-600 rounded-xl shrink-0">
                <Trophy className="h-4.5 w-4.5" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-900 leading-snug">Distributed Hashing Challenge</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Solve your customized consistent ring project.
                </p>
                <div className="inline-flex items-center space-x-1.5 mt-2 bg-amber-500/10 text-amber-800 text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
                  <span>EXPIRES IN 2 DAYS</span>
                </div>
              </div>
            </div>

            {/* Quiz task */}
            <div className="p-4 rounded-2xl bg-violet-50/30 border border-violet-100 flex items-start space-x-3.5">
              <div className="p-2 bg-brand-purple/10 text-brand-purple rounded-xl shrink-0">
                <CheckSquare className="h-4.5 w-4.5" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-slate-900 leading-snug">Google File System Quiz</div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Test your knowledge of master-client heartbeats.
                </p>
                <div className="inline-flex items-center space-x-1.5 mt-2 bg-brand-purple/10 text-brand-purple text-[10px] px-2 py-0.5 rounded-full font-mono font-bold">
                  <span>EXPIRES TODAY</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social peer-to-peer bulletin board section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center space-x-2">
              <Users className="h-5 w-5 text-brand-purple" />
              <span>Peer-to-Peer Community Portal</span>
            </h3>
            <p className="text-xs text-slate-500">Collaborate, read milestones, and post updates to other Academy students.</p>
          </div>
        </div>

        {/* Input box to share update */}
        <form onSubmit={handlePostUpdate} className="relative flex items-center bg-slate-50 border border-slate-200 rounded-2xl p-2 focus-within:border-brand-purple transition">
          <input
            type="text"
            placeholder="Share a study milestone or challenge (e.g. Just passed the consistent hash compiler tests!)"
            value={userUpdateText}
            onChange={(e) => setUserUpdateText(e.target.value)}
            className="flex-1 bg-transparent px-4 py-2 text-slate-800 placeholder-slate-400 text-sm outline-none border-none focus:ring-0"
          />
          <button
            type="submit"
            className="bg-brand-purple hover:bg-brand-purple-dark text-white rounded-xl p-2.5 transition flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        {/* Feed list */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {peerUpdates.map((peer, idx) => {
            const coTheme = COMPANY_THEMES[peer.company];
            return (
              <div key={idx} className="bg-slate-50/50 border border-slate-100 p-4 rounded-2xl space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-slate-900 text-xs">{peer.name}</div>
                    <span className="text-[10px] font-mono text-slate-400">{peer.time}</span>
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed font-medium">&ldquo;{peer.action}&rdquo;</p>
                </div>
                
                <span className={`w-fit text-[10px] font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${coTheme?.primary || "text-slate-600 border-slate-200"}`}>
                  {peer.company} Track
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
