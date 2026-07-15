"use client";

import React, { useState } from "react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import { COMPANY_THEMES } from "../lib/mockData";
import { 
  User, Mail, Building, ShieldCheck, 
  Upload, FileText, CheckCircle2, ChevronRight, Award, Briefcase, DollarSign 
} from "lucide-react";
import { motion } from "motion/react";

export default function ProfileTab() {
  const { user, updateProfile, jobs } = useLearningPlatform();
  const [name, setName] = useState<string>(user?.name || "");
  const [email, setEmail] = useState<string>(user?.email || "");
  const [role, setRole] = useState<string>(user?.targetRole || "");
  const [level, setLevel] = useState<"Student" | "Graduate" | "Professional">(user?.skillLevel || "Graduate");
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Resume states
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [resumeScore, setResumeScore] = useState<number>(75);
  const [atsFeedbacks, setAtsFeedbacks] = useState<string[]>([
    "✓ High keyword match for distributed hash parameters.",
    "⚠ Missing specific MapReduce or GFS scaling indicators.",
    "⚠ Experience metrics could use quantitative percentages.",
  ]);

  if (!user) return null;

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      email,
      targetRole: role,
      skillLevel: level,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Drag-and-drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processMockResume(file.name);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processMockResume(e.target.files[0].name);
    }
  };

  const processMockResume = (fileName: string) => {
    setUploadedFileName(fileName);
    // Simulate grading increase!
    setResumeScore(92);
    setAtsFeedbacks([
      "✓ ATS Match score raised to 92%!",
      "✓ Distributed algorithms sections analyzed correctly.",
      "✓ Quantitative metrics matched to senior FAANG standards.",
    ]);
  };

  // Career placement phases
  const careerPhases = [
    { title: "Resume ATS Optimization", desc: "Achieve 85%+ score on uploaded curriculum resume.", status: "completed" },
    { title: "Distributed Concept Quizzes", desc: "Pass 100% of target company quiz modules.", status: user.completedLessons.length > 0 ? "completed" : "active" },
    { title: "System Code Verification", desc: "Solve the company algorithm challenge playground.", status: user.completedProjects.length > 0 ? "completed" : "locked" },
    { title: "Direct Referral Submissions", desc: "Deliver full profile files to verified admissions partner channels.", status: "locked" },
  ];

  // Filter jobs matching target company
  const filteredJobs = jobs.filter(j => j.company.toLowerCase() === user.targetCompany.toLowerCase());

  return (
    <div id="profile_tab_container" className="space-y-8 font-sans">
      
      {/* Grid wrapper for split panels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left column: Edit Profile Info (Lg-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="font-display font-bold text-base text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
              <ShieldCheck className="h-4.5 w-4.5 text-brand-purple" />
              <span>Secure Profile Configurations</span>
            </h3>

            {isSaved && (
              <div className="bg-green-50 border border-green-100 text-green-700 text-xs px-4 py-2.5 rounded-xl font-medium animate-pulse">
                ✓ Profile changes synchronized successfully!
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <User className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-purple focus:bg-white text-slate-900 rounded-xl py-2.5 pl-9 pr-4 text-xs font-semibold outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Email Contact</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-purple focus:bg-white text-slate-900 rounded-xl py-2.5 pl-9 pr-4 text-xs font-semibold outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Targeted Role</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Building className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-purple focus:bg-white text-slate-900 rounded-xl py-2.5 pl-9 pr-4 text-xs font-semibold outline-none transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Academy Tier</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-brand-purple focus:bg-white text-slate-900 rounded-xl py-2.5 px-4 text-xs font-semibold outline-none transition"
                >
                  <option value="Student">Student Tier</option>
                  <option value="Graduate">Graduate Tier</option>
                  <option value="Professional">Professional Tier</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-brand-purple hover:bg-brand-purple-dark text-white font-bold text-xs py-2.5 rounded-xl shadow-lg shadow-brand-purple/10 transition cursor-pointer"
              >
                Sync Profile Records
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Resume upload & ATS grader (Lg-span-7) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="font-display font-bold text-base text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
              <Upload className="h-4.5 w-4.5 text-brand-purple" />
              <span>ATS Resume Optimizer (Drag-and-Drop)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              
              {/* Grader box (Md-span-5) */}
              <div className="md:col-span-5 bg-slate-50 border border-slate-100 rounded-2xl p-5 text-center space-y-3 shrink-0">
                <div className="text-[10px] font-mono font-bold text-slate-400 tracking-wider uppercase">ATS MATCH INDEX</div>
                <div className="h-28 w-28 rounded-full border-4 border-violet-100 flex items-center justify-center mx-auto relative">
                  <div className="text-3xl font-extrabold text-slate-900">{resumeScore}%</div>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">85%+ score unlocks corporate referral pipelines.</p>
              </div>

              {/* Upload area (Md-span-7) */}
              <div className="md:col-span-7 h-full">
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition flex flex-col items-center justify-center h-full relative cursor-pointer ${
                    dragActive
                      ? "border-brand-purple bg-violet-50/10"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="file"
                    id="resume-file-input"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileInput}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  
                  <FileText className="h-8 w-8 text-slate-400 mb-2" />
                  
                  {uploadedFileName ? (
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-brand-purple leading-tight truncate max-w-[200px]">
                        {uploadedFileName}
                      </div>
                      <div className="text-[10px] text-green-600 font-mono font-bold">OPTIMIZED MATCH</div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-slate-700">Drag & drop resume PDF here</p>
                      <p className="text-[10px] text-slate-400">or click to browse local files</p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* ATS suggestions */}
            <div className="space-y-2 bg-slate-50 border border-slate-100 rounded-2xl p-4">
              <div className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest border-b border-slate-200 pb-1.5 mb-1.5">
                LATEST PARSER FEEDBACK
              </div>
              <div className="space-y-1">
                {atsFeedbacks.map((f, i) => (
                  <p key={i} className="text-xs font-medium text-slate-600 leading-normal">
                    {f}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Career pipeline tracking tools section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Placement Phase Log (Col-span-7) */}
        <div className="md:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <h3 className="font-display font-bold text-base text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Award className="h-4.5 w-4.5 text-brand-purple" />
            <span>Career Placement Pipeline Checklist</span>
          </h3>

          <div className="space-y-4">
            {careerPhases.map((phase, idx) => {
              const isDone = phase.status === "completed";
              const isActive = phase.status === "active";
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-left flex items-start justify-between gap-4 ${
                    isDone
                      ? "border-green-100 bg-green-50/20"
                      : isActive
                        ? "border-brand-purple bg-violet-50/10"
                        : "border-slate-100 bg-slate-50/40 opacity-60"
                  }`}
                >
                  <div className="space-y-1.5">
                    <h4 className="font-display font-bold text-sm text-slate-900">{phase.title}</h4>
                    <p className="text-slate-500 text-xs leading-relaxed">{phase.desc}</p>
                  </div>

                  <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full border ${
                    isDone
                      ? "text-green-700 bg-green-50 border-green-200"
                      : isActive
                        ? "text-brand-purple bg-violet-50 border-violet-200 animate-pulse"
                        : "text-slate-400 bg-slate-100 border-slate-200"
                  }`}>
                    {isDone ? "Completed" : isActive ? "Active" : "Locked"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Matching Jobs Opening (Col-span-5) */}
        <div className="md:col-span-5 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <h3 className="font-display font-bold text-base text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
            <Briefcase className="h-4.5 w-4.5 text-brand-purple" />
            <span>Matched {user.targetCompany} Positions</span>
          </h3>

          <div className="space-y-4">
            {filteredJobs.length === 0 ? (
              <p className="text-slate-400 text-xs py-8 text-center font-medium">No matching listings found. Select different companies in onboarding to query.</p>
            ) : (
              filteredJobs.map((job) => (
                <div key={job.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 truncate leading-none">{job.title}</span>
                      <span className="text-[10px] font-mono font-bold text-brand-purple bg-violet-50 px-2 py-0.5 rounded shrink-0">{job.matchScore}% match</span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">{job.location}</div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-200/50 pt-2.5">
                    <span className="text-xs font-bold text-slate-800 flex items-center leading-none">
                      <DollarSign className="h-3.5 w-3.5 text-slate-400 -mr-0.5" />
                      <span>{job.salary}</span>
                    </span>
                    
                    <a
                      href={job.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-bold text-brand-accent hover:underline flex items-center"
                    >
                      <span>Apply Direct</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
