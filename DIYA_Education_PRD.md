# DIYA Education Platform — Product Requirements Document

**Product Name:** DIYA Education (working title; candidate names: DIYA Learn, DIYA Playbook)
**Company:** Noiier Technologies
**Document Owner:** Sumit
**Version:** 1.0 — Draft
**Date:** July 2026
**Status:** For review

---

## 1. Executive Summary

DIYA Education is a job-readiness platform that replaces the college-course model of learning with an **execution-first playbook model**. Instead of watching lectures and earning certificates, users learn by building the actual projects that big tech companies expect candidates to have built — guided end-to-end by a proactive AI system that learns each user's strengths, gaps, and pace.

The platform is built around four tightly integrated surfaces:

1. **Proactive AI Learning Engine** — a persistent AI companion that profiles the learner, builds a personalized roadmap, and co-builds projects with them.
2. **Coding Panel** — an in-browser IDE where the AI continuously scans code, flags mistakes, and explains *why* something is wrong, not just *what* is wrong.
3. **Theory Panel** — targeted, job-mapped reading material delivered exactly when the learner needs it (just-in-time theory, not front-loaded syllabus).
4. **Voice Interview Panel** — live 1:1 mock interviews conducted by a realtime voice AI, simulating actual technical and behavioral interview rounds.

The core thesis: **the gap between graduates and hireable engineers is not knowledge — it is applied, project-proven, interview-tested skill.** DIYA Education closes that gap.

---

## 2. Problem Statement

### 2.1 The Market Failure

- Indian colleges produce ~1.5M engineering graduates per year, yet employability surveys consistently place job-ready graduates in software roles at under 10%.
- University curricula lag industry needs by 5–10 years. Students graduate knowing theory of OS scheduling but unable to build a REST API, write production Git workflows, or pass a system design round.
- Existing edtech (recorded course platforms, bootcamps) has three structural failures:
  - **Passive consumption:** video courses have <10% completion rates. Watching is not learning.
  - **Generic paths:** one curriculum for everyone, regardless of target role, current level, or learning speed.
  - **No interview bridge:** even users who finish courses freeze in interviews because they've never practiced articulating their work under pressure.

### 2.2 The User's Real Job-To-Be-Done

> "Make me the candidate a hiring manager at a top company would actually pick — with the projects, the depth, and the interview performance to prove it."

Not "teach me Python." Not "give me a certificate."

---

## 3. Product Vision & Positioning

**Vision:** Every learner gets a personal AI technical mentor that knows them deeply, builds real projects with them, and drills them until they are demonstrably job-ready.

**Positioning statement:** *"Not a course. A playbook. You don't watch — you build, you get corrected in real time, and you get interviewed until you're ready."*

**Differentiation matrix:**

| Dimension | Recorded Courses | Bootcamps | DIYA Education |
|---|---|---|---|
| Learning mode | Passive video | Cohort lectures + projects | AI-guided solo building |
| Personalization | None | Minimal | Deep, continuous, proactive |
| Code feedback | None | TA-dependent, delayed | Instant, automatic, in-editor |
| Interview prep | Separate add-on | Mock rounds (human, scarce) | Unlimited AI voice interviews |
| Cost structure | Low price, low value | High price, cohort-gated | Mid price, always-on |
| Outcome artifact | Certificate | Certificate + projects | **Portfolio + interview readiness score** |

---

## 4. Target Users & Personas

### Persona 1 — "Final-Year Ravi" (Primary)
- 21, final-year B.E. student, Tier 2/3 college, Mumbai/Pune belt.
- Knows syntax from college, has never built a deployed project.
- Goal: crack an SDE-1 / AI Engineer role at a product company.
- Pain: doesn't know *what* to build, gets stuck alone, panics in interviews.

### Persona 2 — "Switcher Sneha" (Secondary)
- 26, 3 years in a service company (manual testing / support), wants to move to development or AI engineering.
- Has discipline and limited time (evenings + weekends).
- Pain: needs a compressed, targeted path — cannot afford to relearn everything.

### Persona 3 — "Upskiller Arjun" (Tertiary)
- 24, working developer targeting a jump to big tech (FAANG-tier / top startups).
- Doesn't need basics; needs system design depth, DSA sharpening, and interview reps.
- Pain: no realistic interview practice available on demand.

---

## 5. Core Product Pillars & Feature Requirements

### 5.1 Pillar 1 — Proactive AI Learning Engine ("The Mentor")

The differentiating layer. A persistent, stateful AI system that:

**5.1.1 Learner Profiling (Onboarding)**
- Conversational intake: target role (e.g., Backend Engineer, AI Engineer, Frontend, Data), target companies/tier, timeline, current skill self-assessment.
- Diagnostic assessment: a short adaptive coding + concept quiz to calibrate actual (not self-reported) level.
- Output: a **Learner Graph** — a structured profile of known skills, gaps, learning pace, and target-role requirements.

**5.1.2 Personalized Playbook Generation**
- The engine maps the learner's gap against a **Role Blueprint** (curated skill+project graph per job role, derived from real job descriptions and interview loops at major companies).
- Generates a sequenced playbook: Project 1 → theory injections → Project 2 → interview checkpoint → etc.
- Playbooks are living documents — they re-plan when the learner is faster/slower/stuck.

**5.1.3 Proactive Behavior (not just reactive chat)**
- Detects when the user is stuck (repeated errors, long idle on same file, repeated failed runs) and intervenes with a scoped hint — hint ladders, never full answers first.
- Sends session-start briefings: "Yesterday you got stuck on JWT middleware. Today let's fix that, then move to rate limiting."
- Weekly progress reviews: what was built, what regressed, what the next milestone is, honest readiness assessment.
- Nudges (in-app + email/notification) tuned to the user's schedule commitments.

**5.1.4 Memory & State**
- Every interaction (code submissions, quiz results, interview transcripts, stuck-points) feeds the Learner Graph.
- The AI never asks the user to re-explain their level or history.

### 5.2 Pillar 2 — Coding Panel (AI-Reviewed IDE)

**5.2.1 In-Browser IDE**
- Monaco-based editor, multi-file project workspace, integrated terminal, file tree.
- Language support at launch: Python, JavaScript/TypeScript (Node.js + React). Phase 2: Java, Go, SQL.
- One-click run with sandboxed execution (containerized runners).
- Git integration: every project auto-versioned; "push to GitHub" so projects build the user's real public portfolio.

**5.2.2 Continuous AI Code Review**
- Passive scan: on save / on pause (debounced), the AI reviews changed code and surfaces inline annotations:
  - **Errors:** bugs, logic flaws, security issues (e.g., SQL injection, secrets in code).
  - **Quality:** naming, structure, missing error handling, non-idiomatic patterns.
  - **Concept flags:** "You're using a list here where a set gives O(1) lookup — this is the exact pattern interviewers probe."
- Each annotation links to a micro-lesson in the Theory Panel (deep-link, contextual).
- Severity tiers: blocking (must fix to pass milestone) vs. advisory.

**5.2.3 Milestone-Gated Projects**
- Every playbook project decomposes into milestones with acceptance criteria (automated tests + AI rubric evaluation).
- The AI evaluates not just "does it run" but "would this pass code review at a product company."
- Anti-copy-paste posture: the AI can quiz the user on their own code ("Walk me through why you chose this approach") before unlocking the next milestone — the same mechanism doubles as interview prep.

**5.2.4 Assist Modes**
- **Hint Ladder:** nudge → concept pointer → pseudocode → worked example (never before ladder is exhausted).
- **Pair Mode:** AI writes alongside the user for scaffolding tasks the role doesn't test (e.g., boilerplate), explicitly labeled so learning targets stay hands-on.

### 5.3 Pillar 3 — Theory Panel (Just-in-Time Learning)

- **Job-mapped theory library:** every article exists because a real job requires it — tagged by role, project, and interview frequency.
- **Just-in-time delivery:** theory is injected at the moment of need (before a milestone that requires it, or linked from a code annotation), not front-loaded.
- Format: short (5–10 min) reads with interactive checkpoints (inline questions the AI evaluates conversationally), diagrams, and "how this shows up in interviews" callouts.
- Adaptive depth: the same topic renders at beginner/intermediate/advanced depth based on the Learner Graph.
- Retention system: spaced-repetition micro-quizzes on previously read theory, delivered by the Mentor during session starts.

### 5.4 Pillar 4 — Voice Interview Panel (Live 1:1 AI Interviews)

**5.4.1 Interview Modes**
- **Technical screen:** DSA / coding round — voice conversation + shared coding panel; the interviewer AI watches the code live, probes decisions, applies time pressure realistically.
- **System design round:** voice + shared whiteboard/canvas; AI pushes on trade-offs, scale numbers, failure modes.
- **Behavioral round:** STAR-format questioning grounded in the user's *actual projects on the platform* — uniquely possible because the platform has full context of what they built.
- **Company-style loops:** presets that mimic interview styles of major companies (question style, difficulty curve, pacing).

**5.4.2 Realtime Voice Stack**
- Low-latency speech-to-speech (target <800ms turn latency) using a realtime voice model (user-specified: GPT-5.6 realtime; architecture must be **model-agnostic** behind a provider abstraction so voice/LLM providers can be swapped — see §7).
- Barge-in support (user can interrupt), natural back-channel behavior, configurable interviewer persona (friendly / neutral / stress-interviewer).

**5.4.3 Post-Interview Intelligence**
- Full transcript + recording.
- Scored rubric: communication clarity, problem-solving process, technical correctness, handling of hints, time management.
- **Readiness Score** per role: aggregated across interviews, projects, and quizzes — the platform's headline metric ("You are 78% ready for SDE-1 at product companies; weakest area: system design under time pressure").
- Feedback loops back into the playbook: weak areas spawn new milestones automatically.

### 5.5 Cross-Cutting: Portfolio & Proof Layer
- Public profile: shipped projects (with live deploy links), readiness score history, verified milestone completions.
- Exportable: GitHub repos, resume bullet generation from actual project work ("Built a rate-limited REST API handling X req/s with JWT auth…").

---

## 6. User Journey (Happy Path)

1. **Sign up** → conversational onboarding with the Mentor → diagnostic → Learner Graph created.
2. **Playbook generated:** "Backend Engineer track: 4 projects, 14 weeks at your pace of 8 hrs/week."
3. **Daily loop:** session briefing → build milestone in Coding Panel → AI annotations correct in real time → theory injected when needed → milestone verified via tests + code walkthrough quiz.
4. **Checkpoint:** after Project 1, first voice mock interview → scored → playbook adjusts.
5. **Ramp:** projects get harder, interviews get more realistic, readiness score climbs.
6. **Exit:** readiness score crosses threshold → portfolio finalized → interview-ready with proof.

---

## 7. Technical Architecture (High-Level)

### 7.1 Stack
- **Frontend:** Next.js (React), Monaco Editor, WebRTC/WebSocket for realtime voice, Tailwind.
- **Backend:** FastAPI (Python) — API layer, playbook engine, evaluation services. Node.js sidecar for realtime voice session brokering if needed.
- **AI Orchestration:** LangGraph multi-agent system:
  - *Mentor Agent* (profiling, planning, proactive interventions)
  - *Reviewer Agent* (code scanning, rubric evaluation)
  - *Interviewer Agent* (voice sessions)
  - *Curriculum Agent* (playbook generation/re-planning from Role Blueprints)
- **Model layer:** provider-abstracted (LLM gateway). Text/code review: frontier code model. Voice: realtime speech-to-speech model (GPT-5.6 realtime per spec; abstraction allows Claude/Gemini/other realtime models). Cheap/fast model tier for high-frequency passive scans; frontier tier for milestone evaluation and interviews (cost control).
- **Learner Graph:** Neo4j (skills, gaps, project graph, role blueprints) + PostgreSQL (transactional) + vector store (semantic retrieval over user history and theory library).
- **Code execution:** ephemeral containers (gVisor/Firecracker-style isolation), resource-capped, network-restricted.
- **Infra:** GCP (Cloud Run for services, GKE for runners), Firebase Auth (or custom JWT), object storage for recordings.

### 7.2 Key Technical Risks
| Risk | Mitigation |
|---|---|
| Voice latency kills interview realism | Realtime speech-to-speech API (no STT→LLM→TTS chain); regional edge deployment |
| AI review cost at scale (scan-on-save) | Tiered models; diff-only review; debounce; per-user daily compute budgets |
| Sandbox abuse (crypto mining, attacks) | Hard resource limits, egress blocking, session TTLs |
| Playbook quality (garbage roadmap = churn) | Human-curated Role Blueprints as ground truth; AI personalizes *within* blueprints, doesn't invent curricula |
| Users gaming milestones with AI-generated code | Code walkthrough quizzes; style-consistency signals; the interview layer is the ultimate verifier |

---

## 8. MVP Scope (Phase 1 — 12 weeks)

**In:**
- One role track: **AI Engineer** (or Backend — pick based on demand validation), 3 projects, one complete playbook.
- Coding Panel: Python + JS, run/test, AI review on save, hint ladder.
- Theory Panel: ~40 job-mapped articles for the track, contextual deep-links.
- Mentor: onboarding, playbook generation, stuck-detection, session briefings.
- Voice Interviews: technical screen + behavioral modes only.
- Readiness Score v1.

**Out (Phase 2+):**
- Multiple tracks, system design canvas, company-style loops, mobile app, cohort/community features, recruiter marketplace, certificates, multi-language IDE support.

**MVP success criteria:**
- 100 activated users completing ≥1 project milestone.
- ≥40% week-4 retention among activated users.
- ≥10 users completing a full mock interview and self-reporting it as "realistic."

---

## 9. Success Metrics

| Category | Metric | Target (6 mo post-launch) |
|---|---|---|
| Activation | Onboarding → first milestone completed | ≥50% |
| Engagement | Weekly active builders (wrote code that week) | ≥35% of registered |
| Learning | Avg. milestones/user/week | ≥2 |
| Interview | Mock interviews per active user/month | ≥3 |
| Outcome (north star) | Users reporting job offers / interview conversions | Track from month 4 |
| Quality | AI review helpfulness rating (inline 👍/👎) | ≥80% positive |
| Business | Free → paid conversion | ≥5% |

---

## 10. Monetization

- **Free tier:** onboarding + Project 1 of any track, limited AI reviews/day, 1 mock interview.
- **Pro (₹999–1,499/mo):** full playbooks, unlimited AI review, 8 voice interviews/mo, readiness score, portfolio.
- **Intensive (₹2,999/mo):** unlimited interviews, priority frontier-model reviews, resume/portfolio services.
- **Phase 3 — B2B:** college partnerships (placement-readiness licensing) and recruiter access to verified readiness scores (with user consent) — potential to flip the model where hiring companies subsidize learners.

---

## 11. Risks & Open Questions

1. **Model dependency:** spec names GPT-5.6 for voice; the provider abstraction (§7.1) is a hard requirement, not optional — pricing/deprecation risk is real.
2. **Track choice for MVP:** AI Engineer vs. Backend — validate with a landing page + waitlist split test before building content.
3. **Content curation load:** Role Blueprints and theory library need real human curation upfront (est. 3–4 weeks for one track); AI-generated curriculum without curation is a quality trap.
4. **Trust problem:** users must believe the readiness score means something. Early proof: publish anonymized "score → offer" correlations as soon as data exists.
5. **DIYA brand coherence:** DIYA line already includes Task Planner, CreditLens, UrbanOS — decide whether Education lives under DIYA or merges with the Each Theory concept (creation-first learning), which shares this product's DNA and could be its foundation rather than a separate product.

---

## 12. Phased Roadmap

- **Phase 0 (Weeks 1–2):** Validation — landing page, waitlist, track split-test, 15 user interviews with final-year students.
- **Phase 1 (Weeks 3–14):** MVP build (scope in §8). Closed beta at week 10 with 30 users.
- **Phase 2 (Months 4–6):** Second track, system design interviews, company-style loops, payments, public launch.
- **Phase 3 (Months 7–12):** Mobile companion app, B2B college pilots, recruiter proof layer, regional language support for theory content.

---

*End of document.*
