"use client";

import React, { useState, useRef, useEffect } from "react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import { COMPANY_THEMES } from "../lib/mockData";
import { Message } from "../lib/types";
import { 
  Send, Users, Sparkles, MessageSquare, 
  UserCheck, Compass, Zap, Building, ChevronRight, GraduationCap 
} from "lucide-react";
import { motion } from "motion/react";

export default function MessagingTab() {
  const { 
    user, 
    messages, 
    mentors, 
    sendChatMessage, 
    matchWithMentor, 
    aiResponseLoading 
  } = useLearningPlatform();

  const [activeChannel, setActiveChannel] = useState<"ai-mentor" | "peer" | "career-coach">("ai-mentor");
  const [inputText, setInputText] = useState<string>("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChannel]);

  if (!user) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    sendChatMessage(inputText, activeChannel);
    setInputText("");
  };

  // Filter messages for current active channel
  const currentMessages = messages.filter((msg) => {
    if (activeChannel === "ai-mentor") return msg.sender === "ai-mentor" || msg.sender === "user";
    if (activeChannel === "peer") return msg.sender === "peer" || msg.sender === "user";
    if (activeChannel === "career-coach") return msg.sender === "career-coach" || msg.sender === "user";
    return false;
  });

  const channels = [
    { id: "ai-mentor" as const, name: "AI Code Companion", sub: "Gemini-3.5-Flash Active", icon: Sparkles, color: "text-violet-500 bg-violet-50" },
    { id: "peer" as const, name: "Alex Rivera", sub: "Peer • Stanford Grad", icon: Users, color: "text-blue-500 bg-blue-50" },
    { id: "career-coach" as const, name: "Marcus Vance", sub: "Lead Admissions Advisor", icon: Compass, color: "text-emerald-500 bg-emerald-50" },
  ];

  // Matched Mentor details
  const matchedMentor = mentors.find(m => m.isMatched);

  return (
    <div id="messaging_lobby_root" className="space-y-10 font-sans">
      
      {/* Welcome header */}
      <div className="space-y-2">
        <h2 className="font-display font-extrabold text-3xl text-slate-900 tracking-tight">Collaboration Hub</h2>
        <p className="text-slate-500 text-sm max-w-xl">
          Converse with your assigned AI mentor, coordinate study lobbies with peer graduates, or match with verified industry referrers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[600px] items-stretch">
        
        {/* Left column: channels lists (Lg-span-4) */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="font-display font-bold text-base text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-3">
              <MessageSquare className="h-4.5 w-4.5 text-brand-purple" />
              <span>Active Conversations</span>
            </h3>

            <div className="space-y-2">
              {channels.map((chan) => {
                const isActive = activeChannel === chan.id;
                const Icon = chan.icon;
                return (
                  <button
                    key={chan.id}
                    onClick={() => setActiveChannel(chan.id)}
                    className={`w-full p-3.5 rounded-2xl border text-left flex items-start space-x-3.5 transition duration-150 cursor-pointer ${
                      isActive
                        ? "border-brand-purple bg-violet-50/20"
                        : "border-slate-100 hover:border-slate-200 bg-slate-50/30"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl shrink-0 ${chan.color}`}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-bold text-slate-900 text-xs truncate leading-snug">{chan.name}</div>
                      <div className="text-[10px] font-mono text-slate-400 truncate">{chan.sub}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Connected mentor card */}
          {matchedMentor ? (
            <div className="p-4 bg-violet-50/30 border border-violet-100 rounded-2xl space-y-3.5">
              <div className="flex items-center space-x-3">
                <img
                  src={matchedMentor.avatar}
                  alt={matchedMentor.name}
                  className="h-10 w-10 rounded-full border border-violet-200 object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900 text-xs">{matchedMentor.name}</div>
                  <div className="text-[10px] font-mono text-slate-400">{matchedMentor.role} @ {matchedMentor.company}</div>
                </div>
              </div>
              <div className="flex items-center space-x-1.5 text-[10px] font-bold text-green-700 bg-green-50 border border-green-100 px-2.5 py-1 rounded-full w-fit">
                <UserCheck className="h-3.5 w-3.5" />
                <span>1-on-1 Referral Route Locked</span>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-center space-y-2">
              <p className="text-slate-400 text-xs">No active human mentor matching.</p>
              <button
                onClick={() => {
                  const el = document.getElementById("mentorship_marketplace");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="text-[11px] font-bold text-brand-purple hover:underline"
              >
                Match with Mentor Below ↓
              </button>
            </div>
          )}
        </div>

        {/* Right column: active chat area (Lg-span-8) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex flex-col overflow-hidden h-full">
          
          {/* Header block */}
          <div className="border-b border-slate-100 pb-4 flex items-center justify-between shrink-0">
            <div className="space-y-1">
              <h3 className="font-display font-extrabold text-base text-slate-900">
                {activeChannel === "ai-mentor" ? "AI Code Companion" : activeChannel === "peer" ? "Alex Rivera" : "Marcus Vance"}
              </h3>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                {activeChannel === "ai-mentor" ? "SYSTEMS DESIGN & CODE REVIEW ENGINE" : "STUDY ROOM CO-ORDINATOR"}
              </p>
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {currentMessages.map((msg) => {
              const isMe = msg.sender === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 max-w-[85%] ${
                    isMe ? "ml-auto flex-row-reverse text-right" : "mr-auto text-left"
                  }`}
                >
                  <img
                    src={msg.avatar || "https://picsum.photos/seed/anon/100"}
                    alt={msg.senderName}
                    className="h-8.5 w-8.5 rounded-full object-cover border shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400 leading-none">
                      {msg.senderName} • {msg.timestamp}
                    </div>
                    
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                      isMe
                        ? "bg-brand-purple text-white rounded-tr-none"
                        : "bg-slate-50 border border-slate-100 text-slate-800 rounded-tl-none font-medium"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* AI typing state indicator */}
            {aiResponseLoading && activeChannel === "ai-mentor" && (
              <div className="flex items-center space-x-3 text-slate-400 text-xs font-mono py-2 mr-auto">
                <div className="h-5 w-5 rounded-full bg-violet-100 text-violet-500 animate-spin flex items-center justify-center">
                  <Sparkles className="h-3.5 w-3.5" />
                </div>
                <span>Gemini is compiling feedback...</span>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Inputs bar */}
          <form onSubmit={handleSend} className="pt-4 border-t border-slate-100 flex items-center gap-3 shrink-0">
            <input
              type="text"
              placeholder={
                activeChannel === "ai-mentor"
                  ? "Ask any engineering questions (e.g. Explain Consistent Hashing vs Rendezvous Hashing...)"
                  : "Type your message..."
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 focus:border-brand-purple focus:bg-white text-slate-800 rounded-xl px-4 py-3 text-xs font-medium outline-none transition"
            />
            <button
              type="submit"
              className="bg-brand-purple hover:bg-brand-purple-dark text-white rounded-xl p-3 shadow-lg shadow-brand-purple/10 cursor-pointer shrink-0 transition"
            >
              <Send className="h-4.5 w-4.5" />
            </button>
          </form>

        </div>
      </div>

      {/* Human Mentorship Marketplace Matching section */}
      <div id="mentorship_marketplace" className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <div className="space-y-1">
          <h3 className="font-display font-bold text-lg text-slate-900 flex items-center space-x-2">
            <GraduationCap className="h-5 w-5 text-brand-purple" />
            <span>Assigned Human Mentors Directory</span>
          </h3>
          <p className="text-xs text-slate-500">Lock direct 1-on-1 matches with engineering architects at top tech firms for code mock reviews and referral tracking.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.map((men) => {
            const coTheme = COMPANY_THEMES[men.company];
            return (
              <div
                key={men.id}
                className={`bg-slate-50/50 border border-slate-200/60 p-5 rounded-2xl flex flex-col justify-between space-y-4 ${
                  men.isMatched ? "ring-2 ring-brand-purple" : ""
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between">
                    <img
                      src={men.avatar}
                      alt={men.name}
                      className="h-12 w-12 rounded-full object-cover border border-slate-200 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <span className={`text-[9px] font-mono font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${coTheme?.primary}`}>
                      {men.company}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="font-bold text-slate-950 text-sm">{men.name}</div>
                    <div className="text-[11px] font-medium text-brand-purple">{men.role}</div>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-normal">{men.bio}</p>
                  </div>

                  {/* Skills tags */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {men.skills.map((sk) => (
                      <span key={sk} className="text-[9px] bg-white border border-slate-200 text-slate-500 px-2 py-0.5 rounded">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => matchWithMentor(men.id)}
                  disabled={men.isMatched}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center space-x-2 ${
                    men.isMatched
                      ? "bg-green-100 text-green-800 border border-green-200 cursor-default"
                      : "bg-white hover:bg-brand-purple hover:text-white text-slate-800 border border-slate-200"
                  }`}
                >
                  {men.isMatched ? (
                    <>
                      <UserCheck className="h-4 w-4" />
                      <span>Synced (Referral Path Confirmed)</span>
                    </>
                  ) : (
                    <>
                      <span>Select Human Advisor</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
