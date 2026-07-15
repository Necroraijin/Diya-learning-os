"use client";

import React, { useState } from "react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import { TargetCompany } from "../lib/types";
import { COMPANY_THEMES } from "../lib/mockData";
import { ChevronRight, Target, Award, Briefcase, GraduationCap, Check, Sparkles } from "lucide-react";
import { motion } from "motion/react";

export default function OnboardingView() {
  const { user, submitOnboarding, onboardingLoading } = useLearningPlatform();
  const [selectedCompany, setSelectedCompany] = useState<TargetCompany>("Google");
  const [selectedRole, setSelectedRole] = useState<string>("Systems Software Engineer");
  const [selectedLevel, setSelectedLevel] = useState<"Student" | "Graduate" | "Professional">("Graduate");

  const companies: { name: TargetCompany; techStack: string }[] = [
    { name: "Google", techStack: "Go / C++ / BigTable / Distributed Rings" },
    { name: "Meta", techStack: "PHP-Hack / React / TAO Graphs / Feeds" },
    { name: "Netflix", techStack: "Java / Node.js / Chaos Monkey / Limiters" },
    { name: "Stripe", techStack: "Ruby / TypeScript / Immutable Ledgers" },
    { name: "Apple", techStack: "Swift / Rust / Enclaves / Merkle Sync" },
    { name: "Microsoft", techStack: "C# / Python / Consensus / Virtualization" },
  ];

  const roles = [
    "Systems Software Engineer",
    "Full Stack Web Engineer",
    "Backend Core Architect",
    "Machine Learning Infrastructure",
  ];

  const levels: { value: "Student" | "Graduate" | "Professional"; desc: string }[] = [
    { value: "Student", desc: "Currently studying, looking for internships." },
    { value: "Graduate", desc: "Recently completed degree, looking for junior/mid roles." },
    { value: "Professional", desc: "Working software engineer, aiming for Staff/Senior promotion." },
  ];

  const handleComplete = () => {
    void submitOnboarding(selectedCompany, selectedRole, selectedLevel);
  };

  return (
    <div id="onboarding_container" className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-6 font-sans">
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-60 pointer-events-none" />

      <motion.div 
        initial={{ y: 15, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-3xl bg-white border border-slate-200/80 rounded-3xl p-8 md:p-10 shadow-xl shadow-slate-200/40 relative z-10 space-y-8"
      >
        {/* Onboarding Header */}
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 bg-violet-100 text-brand-purple font-mono font-bold text-[10px] px-3.5 py-1 rounded-full tracking-wider uppercase">
            <Sparkles className="h-3 w-3 animate-spin text-brand-purple-light" />
            <span>Workspace Setup</span>
          </div>
          <h2 className="font-display font-extrabold text-3xl text-slate-900 tracking-tight">
            Hi {user?.name || "there"}, customize your pathway
          </h2>
          <p className="text-slate-500 text-sm max-w-xl">
            Select your target company and skill levels so we can configure your industry-realistic projects and algorithm modules.
          </p>
        </div>

        {/* Question 1: Goal Company */}
        <div className="space-y-4">
          <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block">
            Question 1: Which company is your target destination?
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {companies.map((comp) => {
              const theme = COMPANY_THEMES[comp.name];
              const isSelected = selectedCompany === comp.name;
              return (
                <button
                  key={comp.name}
                  onClick={() => setSelectedCompany(comp.name)}
                  className={`relative p-5 rounded-2xl border-2 text-left transition duration-200 cursor-pointer overflow-hidden ${
                    isSelected
                      ? "border-brand-purple bg-violet-50/20 shadow-md shadow-violet-500/5"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 bg-brand-purple text-white p-1 rounded-full">
                      <Check className="h-3 w-3" />
                    </div>
                  )}
                  <div className="space-y-1">
                    <div className="font-display font-bold text-slate-900 text-base">{comp.name}</div>
                    <div className="text-[10px] font-mono text-slate-500">{comp.techStack}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Question 2: Target Role */}
        <div className="space-y-4">
          <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block">
            Question 2: Select your target engineering role
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {roles.map((role) => {
              const isSelected = selectedRole === role;
              return (
                <button
                  key={role}
                  onClick={() => setSelectedRole(role)}
                  className={`p-4 rounded-xl border-2 text-left transition duration-200 flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? "border-brand-purple bg-violet-50/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Briefcase className={`h-4.5 w-4.5 ${isSelected ? "text-brand-purple" : "text-slate-400"}`} />
                    <span className="text-sm font-semibold text-slate-800">{role}</span>
                  </div>
                  {isSelected && (
                    <div className="bg-brand-purple text-white p-0.5 rounded-full">
                      <Check className="h-2.5 w-2.5" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question 3: Skill Level */}
        <div className="space-y-4">
          <label className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block">
            Question 3: What is your current professional stage?
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {levels.map((lvl) => {
              const isSelected = selectedLevel === lvl.value;
              return (
                <button
                  key={lvl.value}
                  onClick={() => setSelectedLevel(lvl.value)}
                  className={`p-5 rounded-2xl border-2 text-left transition duration-200 cursor-pointer space-y-2 flex flex-col justify-between ${
                    isSelected
                      ? "border-brand-purple bg-violet-50/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <GraduationCap className={`h-5 w-5 ${isSelected ? "text-brand-purple" : "text-slate-400"}`} />
                      <span className="text-sm font-bold text-slate-900">{lvl.value}</span>
                    </div>
                    {isSelected && (
                      <div className="bg-brand-purple text-white p-0.5 rounded-full">
                        <Check className="h-2.5 w-2.5" />
                      </div>
                    )}
                  </div>
                  <p className="text-slate-500 text-xs leading-relaxed">{lvl.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs font-mono text-slate-400">
            {onboardingLoading ? "AI mentor is generating your curriculum…" : "Step 3 of 3 • Custom curriculum waiting"}
          </div>
          <button
            onClick={handleComplete}
            disabled={onboardingLoading}
            className="bg-brand-purple hover:bg-brand-purple-dark disabled:opacity-70 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl shadow-lg shadow-brand-purple/20 transition flex items-center space-x-2 cursor-pointer"
          >
            {onboardingLoading ? (
              <>
                <span className="h-4 w-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Generating…</span>
              </>
            ) : (
              <>
                <span>Activate Custom Study Path</span>
                <ChevronRight className="h-4.5 w-4.5" />
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
