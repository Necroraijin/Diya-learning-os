"use client";

import React, { useState } from "react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import { LessonModule, ProjectModule, TargetCompany } from "../lib/types";
import { COMPANY_THEMES } from "../lib/mockData";
import { 
  BookOpen, Code, ChevronLeft, CheckCircle, 
  Terminal, Sparkles, Zap, Award, Play, BookOpenText, RotateCcw, AlertTriangle 
} from "lucide-react";
import { motion } from "motion/react";

export default function LearningTab() {
  const { 
    lessons, 
    projects, 
    user, 
    activeLesson, 
    setActiveLesson, 
    activeProject, 
    setActiveProject,
    completeLessonQuiz,
    submitCodeSolution,
    askAiForCodeReview
  } = useLearningPlatform();

  // Lesson states
  const [selectedQuizAnswers, setSelectedQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  // Project Playground states
  const [userCode, setUserCode] = useState<string>("");
  const [terminalOutput, setTerminalOutput] = useState<string>("Compile terminal ready. Make code modifications and press 'Run Unit Tests'.");
  const [terminalIsError, setTerminalIsError] = useState<boolean>(false);
  const [aiFeedback, setAiFeedback] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  if (!user) return null;

  // Handles starting a lesson
  const handleStartLesson = (lesson: LessonModule) => {
    setActiveLesson(lesson);
    setSelectedQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  };

  // Handles starting a project
  const handleStartProject = (project: ProjectModule) => {
    setActiveProject(project);
    setUserCode(project.codeTemplate);
    setTerminalOutput("Terminal loaded. Implement the missing method and click 'Run Unit Tests' to execute code against unit test constraints.");
    setTerminalIsError(false);
    setAiFeedback("");
  };

  // Lesson Quiz Submission
  const handleQuizSubmit = (lesson: LessonModule) => {
    let score = 0;
    lesson.interactiveQuiz.forEach((q, idx) => {
      if (selectedQuizAnswers[idx] === q.correctIndex) {
        score++;
      }
    });

    setQuizScore(score);
    setQuizSubmitted(true);

    if (score === lesson.interactiveQuiz.length) {
      completeLessonQuiz(lesson.id);
    }
  };

  // Code compiler invocation
  const handleRunCodeTests = () => {
    if (!activeProject) return;
    setTerminalOutput("Compiling files...\nLinker established...\nExecuting unit tests...\n\n");
    
    setTimeout(() => {
      const result = submitCodeSolution(activeProject.id, userCode);
      setTerminalOutput(result.log);
      setTerminalIsError(!result.success);
    }, 1000);
  };

  // Code feedback invocation
  const handleGetAiReview = async () => {
    if (!activeProject) return;
    setAiLoading(true);
    setAiFeedback("Analyzing code logic for edge cases and performance factors. Please wait...");
    
    try {
      const review = await askAiForCodeReview(activeProject.id, userCode);
      setAiFeedback(review);
    } catch (e) {
      setAiFeedback("AI Feedback server is currently offline. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  // Reset challenge code
  const handleResetCode = () => {
    if (activeProject && confirm("Are you sure you want to discard your edits and reset the playground code?")) {
      setUserCode(activeProject.codeTemplate);
      setTerminalOutput("Terminal reset. Code restored back to original template.");
      setTerminalIsError(false);
    }
  };

  // Renders the syllabus menu listing
  if (!activeLesson && !activeProject) {
    return (
      <div id="learning_lobby_grid" className="space-y-10 font-sans">
        
        {/* Course Header summary */}
        <div className="space-y-2">
          <h2 className="font-display font-extrabold text-3xl text-slate-900 tracking-tight">Active Curriculum Roadmap</h2>
          <p className="text-slate-500 text-sm max-w-xl">
            Choose a core design module or an engineering project to level up your professional skills.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Syllabus Lessons Card (Col-span-7) */}
          <div className="lg:col-span-7 space-y-6">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center space-x-2.5">
              <BookOpenText className="h-5 w-5 text-brand-purple" />
              <span>Syllabus Modules</span>
            </h3>

            <div className="space-y-4">
              {lessons.map((lesson) => {
                const isCompleted = user.completedLessons.includes(lesson.id);
                const theme = COMPANY_THEMES[lesson.company] || { primary: "text-slate-600 bg-slate-50" };
                return (
                  <div
                    key={lesson.id}
                    className="bg-white border border-slate-200 hover:border-slate-300 p-5 rounded-2xl shadow-sm transition flex items-start justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2.5">
                        <span className={`text-[10px] font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${theme.primary}`}>
                          {lesson.company}
                        </span>
                        <span className="text-slate-400 text-xs font-medium">• {lesson.duration}</span>
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-slate-900 text-base">{lesson.title}</h4>
                        <p className="text-slate-500 text-xs leading-relaxed">{lesson.summary}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between self-stretch shrink-0">
                      {isCompleted ? (
                        <div className="flex items-center space-x-1.5 text-green-600 font-bold text-xs bg-green-50 border border-green-100 px-2.5 py-1 rounded-full">
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Passed</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleStartLesson(lesson)}
                          className="bg-slate-900 hover:bg-brand-purple text-white text-xs font-bold py-2 px-4 rounded-xl shadow-sm transition shrink-0 cursor-pointer"
                        >
                          Review Unit
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Production Coding Projects Card (Col-span-5) */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="font-display font-bold text-lg text-slate-900 flex items-center space-x-2.5">
              <Code className="h-5 w-5 text-brand-purple" />
              <span>FAANG Challenges</span>
            </h3>

            <div className="space-y-4">
              {projects.map((proj) => {
                const isCompleted = user.completedProjects.includes(proj.id);
                const isLocked = user.targetCompany !== proj.company && !isCompleted;
                const theme = COMPANY_THEMES[proj.company] || { primary: "text-slate-600 bg-slate-50" };

                return (
                  <div
                    key={proj.id}
                    className={`bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 ${
                      isLocked ? "opacity-60" : "hover:border-slate-300 transition"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${theme.primary}`}>
                          {proj.company} Challenge
                        </span>
                        <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                          proj.difficulty === "Hard" ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"
                        }`}>
                          {proj.difficulty}
                        </span>
                      </div>

                      <h4 className="font-display font-bold text-slate-950 text-base">{proj.title}</h4>
                      <p className="text-slate-500 text-xs leading-relaxed">{proj.overview.substring(0, 110)}...</p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-slate-400 text-xs font-mono">{proj.duration}</div>
                      {isCompleted ? (
                        <div className="flex items-center space-x-1.5 text-green-600 font-bold text-xs bg-green-50 border border-green-100 px-2.5 py-1 rounded-full">
                          <CheckCircle className="h-3.5 w-3.5" />
                          <span>Solved</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleStartProject(proj)}
                          className="bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-md shadow-brand-purple/10 transition cursor-pointer"
                        >
                          Open Compiler
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Lesson View with Multi-Choice Quiz
  if (activeLesson) {
    const isLessonDone = user.completedLessons.includes(activeLesson.id);
    return (
      <div id="active_lesson_container" className="space-y-6 max-w-4xl mx-auto font-sans">
        
        {/* Header toolbar */}
        <button
          onClick={() => setActiveLesson(null)}
          className="flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 transition focus:outline-none"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
          <span>Exit Syllabus Module</span>
        </button>

        {/* Content Panel */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-5 w-5 text-brand-purple" />
            <h3 className="font-display font-extrabold text-2xl text-slate-900">{activeLesson.title}</h3>
          </div>

          <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line border-b border-slate-100 pb-6">
            {activeLesson.content}
          </div>

          {/* Interactive Quiz Area */}
          <div className="space-y-6">
            <h4 className="font-display font-bold text-lg text-slate-900 flex items-center space-x-2">
              <Award className="h-5 w-5 text-amber-500" />
              <span>Interactive Knowledge Gate</span>
            </h4>

            <div className="space-y-6">
              {activeLesson.interactiveQuiz.map((q, idx) => (
                <div key={idx} className="space-y-3">
                  <div className="text-slate-800 font-semibold text-sm">
                    {idx + 1}. {q.question}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, optIdx) => {
                      const isSelected = selectedQuizAnswers[idx] === optIdx;
                      const isCorrect = q.correctIndex === optIdx;
                      return (
                        <button
                          key={optIdx}
                          disabled={quizSubmitted}
                          onClick={() => setSelectedQuizAnswers({ ...selectedQuizAnswers, [idx]: optIdx })}
                          className={`p-4 rounded-xl border text-left text-xs font-semibold transition ${
                            quizSubmitted
                              ? isCorrect
                                ? "border-green-300 bg-green-50 text-green-800"
                                : isSelected
                                  ? "border-red-300 bg-red-50 text-red-800"
                                  : "border-slate-100 bg-slate-50 text-slate-400"
                              : isSelected
                                ? "border-brand-purple bg-violet-50/20 text-brand-purple"
                                : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {quizSubmitted && selectedQuizAnswers[idx] === q.correctIndex && (
                    <p className="text-[11px] text-green-600 font-medium leading-relaxed bg-green-50/50 p-2.5 rounded-lg border border-green-100">
                      ✓ Correct: {q.explanation}
                    </p>
                  )}
                  {quizSubmitted && selectedQuizAnswers[idx] !== q.correctIndex && (
                    <p className="text-[11px] text-red-600 font-medium leading-relaxed bg-red-50/50 p-2.5 rounded-lg border border-red-100">
                      ✗ Incorrect. Correct answer was options {q.correctIndex + 1}. {q.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                {quizSubmitted && quizScore === activeLesson.interactiveQuiz.length && (
                  <span className="text-xs font-bold text-green-600 bg-green-50 border border-green-100 px-3 py-1.5 rounded-full">
                    Syllabus Completed! +100 XP Earned
                  </span>
                )}
              </div>
              
              {!quizSubmitted ? (
                <button
                  onClick={() => handleQuizSubmit(activeLesson)}
                  disabled={Object.keys(selectedQuizAnswers).length < activeLesson.interactiveQuiz.length}
                  className="bg-brand-purple hover:bg-brand-purple-dark disabled:bg-slate-200 text-white font-bold text-xs px-6 py-3 rounded-xl shadow transition cursor-pointer"
                >
                  Verify Answers
                </button>
              ) : (
                <button
                  onClick={() => handleStartLesson(activeLesson)}
                  className="text-brand-purple hover:underline text-xs font-bold flex items-center space-x-1"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry Quiz</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Split-Screen Code Playground (Inspired by HackerRank)
  if (activeProject) {
    return (
      <div id="hacker_rank_playground" className="flex flex-col h-[calc(100vh-140px)] min-h-[500px] font-sans">
        
        {/* Subheader Toolbar */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-4 bg-slate-50">
          <button
            onClick={() => setActiveProject(null)}
            className="flex items-center space-x-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition focus:outline-none"
          >
            <ChevronLeft className="h-4.5 w-4.5" />
            <span>Curriculum Lobby</span>
          </button>

          <span className="text-xs font-mono font-bold text-slate-400 bg-white border border-slate-200 px-3 py-1 rounded-lg">
            HackerRank Split Screen Engine • {activeProject.company} Track
          </span>
        </div>

        {/* Big Workspace layout */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
          
          {/* Left panel: challenge info & instructions & AI mentor feedback (lg-span-5) */}
          <div className="lg:col-span-5 flex flex-col space-y-4 overflow-y-auto pr-2">
            
            {/* Description card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono font-bold text-slate-400 tracking-wider block uppercase">SYSTEM DESIGN CHALLENGE</span>
                <h3 className="font-display font-extrabold text-xl text-slate-900 leading-tight">{activeProject.title}</h3>
              </div>

              <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                <p>{activeProject.overview}</p>
                
                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-1 font-mono text-[11px] text-slate-700">
                  <div className="font-bold text-slate-900 border-b border-slate-200 pb-1 mb-1">SYSTEM ARCHITECTURE:</div>
                  <p className="leading-normal">{activeProject.architecture}</p>
                </div>

                <div className="space-y-1">
                  <div className="font-bold text-slate-900">INSTRUCTIONS:</div>
                  <p>{activeProject.instructions}</p>
                </div>
              </div>
            </div>

            {/* AI-Assistant Sidepanel */}
            <div className="bg-slate-900 text-slate-300 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-white">
                  <Sparkles className="h-4.5 w-4.5 text-violet-400 animate-pulse" />
                  <span className="font-display font-bold text-sm">Gemini AI Tutor Chat</span>
                </div>
                <button
                  onClick={handleGetAiReview}
                  disabled={aiLoading}
                  className="bg-violet-950 hover:bg-violet-900 border border-violet-800 text-violet-200 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full flex items-center space-x-1 cursor-pointer disabled:opacity-55"
                >
                  <Zap className="h-3 w-3 text-violet-400" />
                  <span>{aiLoading ? "Reviewing..." : "Get Code Review"}</span>
                </button>
              </div>

              <div className="max-h-52 overflow-y-auto pr-1 text-xs font-sans leading-relaxed text-slate-400 whitespace-pre-line border-t border-slate-800/60 pt-3">
                {aiFeedback ? (
                  aiFeedback
                ) : (
                  <p className="text-slate-500 italic">
                    Stuck on the hashing logic or boundary array search? Click &ldquo;Get Code Review&rdquo; above to run an AI-powered code analysis on your draft.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right panel: rich editor + console (lg-span-7) */}
          <div className="lg:col-span-7 flex flex-col h-full overflow-hidden">
            
            {/* Rich code editor */}
            <div className="flex-1 flex flex-col border border-slate-200 rounded-2xl bg-slate-950 overflow-hidden min-h-[250px]">
              
              {/* Fake IDE menu header */}
              <div className="bg-slate-900 px-4 py-2 flex items-center justify-between border-b border-slate-800 shrink-0">
                <div className="flex items-center space-x-1 text-xs font-mono text-slate-400">
                  <Terminal className="h-4 w-4 text-violet-400" />
                  <span>main.ts</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleResetCode}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition focus:outline-none"
                    title="Reset to Template"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Editable Area */}
              <div className="flex-1 relative overflow-hidden">
                <textarea
                  value={userCode}
                  onChange={(e) => setUserCode(e.target.value)}
                  className="absolute inset-0 w-full h-full bg-slate-950 text-emerald-400 font-mono text-[11px] md:text-xs leading-relaxed p-5 outline-none resize-none border-none focus:ring-0 select-text"
                  spellCheck="false"
                />
              </div>
            </div>

            {/* Terminal Console */}
            <div className="h-44 mt-4 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shrink-0">
              <div className="bg-slate-950 px-4 py-1.5 text-[10px] font-mono text-slate-500 border-b border-slate-800 flex items-center justify-between">
                <span>CONSOLIDATED COMPILER TERMINAL</span>
                <span className={terminalIsError ? "text-red-400 font-bold" : "text-emerald-400 font-bold"}>
                  {terminalIsError ? "COMPILE FAILED" : "SYSTEM ONLINE"}
                </span>
              </div>
              <div className="flex-1 p-4 overflow-y-auto font-mono text-[10px] md:text-xs text-slate-300 leading-normal whitespace-pre-wrap select-text">
                {terminalOutput}
              </div>

              {/* Compiler Controls */}
              <div className="bg-slate-950 px-4 py-3 border-t border-slate-800 flex items-center justify-between gap-4 shrink-0">
                <span className="text-[10px] text-slate-500 font-mono">Output matches ECMAScript 2020 target specification.</span>
                
                <button
                  onClick={handleRunCodeTests}
                  className="bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center space-x-2 cursor-pointer shadow-lg shadow-brand-purple/10"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  <span>Run Unit Tests</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    );
  }

  return null;
}
