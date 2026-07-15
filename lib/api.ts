"use client";

/**
 * Thin client for the DIYA FastAPI backend.
 *
 * Base URL comes from NEXT_PUBLIC_API_BASE (default http://localhost:8000).
 * Every call has a short timeout so the UI degrades gracefully to sample data
 * when the backend isn't running yet.
 */

import type {
  OnboardingResult,
  BackendPlaybook,
  CodeReviewResult,
  RagAnswer,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, "") || "http://localhost:8000";

const DEFAULT_TIMEOUT = 20000; // curriculum generation can call the LLM

async function req<T>(
  path: string,
  init: RequestInit = {},
  timeout = DEFAULT_TIMEOUT
): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", ...(init.headers || {}) },
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`API ${res.status}: ${detail || res.statusText}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export interface OnboardPayload {
  name: string;
  email: string;
  target_role: string;
  target_companies: string[];
  timeline_weeks: number;
  hours_per_week: number;
  self_assessment: string;
  diagnostic: Record<string, number>;
}

export const api = {
  base: API_BASE,

  health: () => req<{ status: string; llm_provider: string }>("/health", {}, 4000),

  onboard: (payload: OnboardPayload) =>
    req<OnboardingResult>("/onboarding", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  mentorBriefing: (learnerId: string) =>
    req<{ briefing: string }>(`/mentor/briefing/${learnerId}`),

  mentorChat: (learnerId: string, message: string) =>
    req<{ reply: string }>("/mentor/chat", {
      method: "POST",
      body: JSON.stringify({ learner_id: learnerId, message }),
    }),

  regeneratePlaybook: (learnerId: string) =>
    req<BackendPlaybook>(`/playbook/${learnerId}/regenerate`, { method: "POST" }),

  review: (learnerId: string, projectKey: string, code: string, instructions = "") =>
    req<CodeReviewResult>("/review", {
      method: "POST",
      body: JSON.stringify({
        learner_id: learnerId,
        project_key: projectKey,
        code,
        instructions,
      }),
    }),

  theoryAsk: (question: string, role?: string, level = "intermediate") =>
    req<RagAnswer>("/theory/ask", {
      method: "POST",
      body: JSON.stringify({ question, role, level }),
    }),
};
