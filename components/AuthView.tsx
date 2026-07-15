"use client";

import React, { useState } from "react";
import { useLearningPlatform } from "../lib/LearningPlatformContext";
import { KeyRound, Mail, User, Sparkles, ArrowRight, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

export default function AuthView() {
  const { signUp, signIn, setView } = useLearningPlatform();
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const isSignUp = mode === "signup";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (isSignUp && !name.trim()) return setError("Please enter your full name.");
    if (!email.trim()) return setError("Please enter an email address.");
    if (password.length < 5) return setError("Password must be at least 5 characters.");

    if (isSignUp) {
      signUp(name.trim(), email.trim());
    } else if (!signIn(email.trim())) {
      setError("We couldn't find that account. Try signing up instead.");
    }
  };

  // Placeholder for real Google OAuth — wired to the mock auth flow for now.
  // When the backend auth is connected, swap this for the OAuth redirect.
  const handleGoogle = () => {
    setError("");
    if (isSignUp) {
      signUp(name.trim() || "Google Learner", email.trim() || "learner@gmail.com");
    } else {
      signIn(email.trim() || "learner@gmail.com");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6 py-12 font-sans relative">
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(139,92,246,0.10),transparent)] pointer-events-none" />

      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-8 shadow-xl shadow-slate-200/60"
      >
        <button onClick={() => setView("landing")}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 hover:text-slate-600 transition mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>

        {/* Brand */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/25 mb-4">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <h2 className="font-display font-extrabold text-2xl tracking-tight text-slate-900">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            {isSignUp ? "Start building your path to a big-tech job" : "Continue where you left off"}
          </p>
        </div>

        {/* Segmented toggle */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-6 text-sm font-semibold">
          {(["signup", "signin"] as const).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(""); }}
              className={`py-2 rounded-lg transition ${
                mode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {m === "signup" ? "Sign Up" : "Sign In"}
            </button>
          ))}
        </div>

        {/* Google */}
        <button
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-3 border border-slate-200 hover:bg-slate-50 rounded-xl py-3 text-sm font-semibold text-slate-700 transition"
        >
          <GoogleLogo />
          Continue with Google
        </button>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-slate-100" />
          <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">or</span>
          <div className="flex-1 h-px bg-slate-100" />
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-xs px-4 py-3 rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <Field label="Full Name" icon={<User className="h-4 w-4" />}>
              <input type="text" placeholder="e.g. Avyukt Singh" value={name}
                onChange={(e) => setName(e.target.value)} className={inputCls} />
            </Field>
          )}
          <Field label="Email Address" icon={<Mail className="h-4 w-4" />}>
            <input type="email" placeholder="you@example.com" value={email}
              onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Password" icon={<KeyRound className="h-4 w-4" />}>
            <input type="password" placeholder="••••••••" value={password}
              onChange={(e) => setPassword(e.target.value)} className={inputCls} />
          </Field>

          <button type="submit"
            className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-violet-600/20 transition flex items-center justify-center gap-2">
            {isSignUp ? "Create account" : "Sign in"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          {isSignUp ? "Already have an account? " : "New to DIYA? "}
          <button
            onClick={() => { setMode(isSignUp ? "signin" : "signup"); setError(""); }}
            className="text-violet-600 hover:text-violet-700 font-bold"
          >
            {isSignUp ? "Sign in" : "Create one"}
          </button>
        </p>
      </motion.div>
    </div>
  );
}

const inputCls =
  "w-full bg-slate-50 focus:bg-white text-slate-900 placeholder-slate-400 border border-slate-200 focus:border-violet-500 rounded-xl py-3 pl-11 pr-4 text-sm font-medium focus:ring-2 focus:ring-violet-200 outline-none transition";

function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">{label}</label>
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">{icon}</span>
        {children}
      </div>
    </div>
  );
}
