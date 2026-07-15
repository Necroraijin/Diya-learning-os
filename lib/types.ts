export type TargetCompany = "Google" | "Meta" | "Netflix" | "Apple" | "Microsoft" | "Stripe";

export interface UserProfile {
  name: string;
  email: string;
  targetCompany: TargetCompany;
  targetRole: string;
  skillLevel: "Student" | "Graduate" | "Professional";
  isOnboarded: boolean;
  streak: number;
  xp: number;
  completedLessons: string[];
  completedProjects: string[];
  careerStage: string; // e.g., "Resume Prepared", "Technical Screener", "Mock Interview"
}

export interface ProjectModule {
  id: string;
  title: string;
  company: TargetCompany;
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
  tags: string[];
  overview: string;
  architecture: string;
  instructions: string;
  codeTemplate: string;
  solutionCode: string;
  testCases: { input: string; output: string }[];
}

export interface LessonModule {
  id: string;
  title: string;
  company: TargetCompany;
  duration: string;
  completed: boolean;
  summary: string;
  content: string;
  interactiveQuiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface Message {
  id: string;
  sender: "user" | "ai-mentor" | "peer" | "career-coach";
  senderName: string;
  avatar: string;
  text: string;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  type: "milestone" | "deadline" | "achievement" | "social";
  timestamp: string;
  read: boolean;
}

export interface Mentor {
  id: string;
  name: string;
  role: string;
  company: TargetCompany;
  bio: string;
  avatar: string;
  skills: string[];
  availability: string[];
  isMatched: boolean;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  matchScore: number;
  link: string;
}

/* ------------------------------------------------------------------ *
 *  Backend (FastAPI) shapes — the AI-generated curriculum & friends
 * ------------------------------------------------------------------ */

export type PlaybookItemType = "project" | "theory" | "interview" | "checkpoint";
export type PlaybookItemStatus = "locked" | "active" | "done";

export interface BackendPlaybookItem {
  id: string;
  type: PlaybookItemType;
  title: string;
  rationale: string;
  skills: string[];
  estimated_hours: number;
  status: PlaybookItemStatus;
}

export interface BackendPlaybook {
  id: string;
  learner_id: string;
  role: string;
  items: BackendPlaybookItem[];
  generated_at: string;
  version: number;
}

export interface BackendSkillNode {
  name: string;
  level: "unknown" | "beginner" | "intermediate" | "advanced";
  confidence: number;
  evidence: string[];
}

export interface BackendLearnerGraph {
  learner_id: string;
  skills: BackendSkillNode[];
  gaps: string[];
  pace: string;
  stuck_points: string[];
}

export interface BackendProfile {
  id: string;
  name: string;
  email: string;
  target_role: string;
  target_companies: string[];
}

export interface OnboardingResult {
  profile: BackendProfile;
  learner_graph: BackendLearnerGraph;
  playbook: BackendPlaybook;
}

export interface CodeAnnotation {
  line: number | null;
  severity: "blocking" | "advisory";
  category: "error" | "quality" | "concept" | "security";
  message: string;
  why: string;
  theory_link: string | null;
}

export interface CodeReviewResult {
  id: string;
  learner_id: string;
  project_key: string;
  annotations: CodeAnnotation[];
  passes_milestone: boolean;
  summary: string;
}

export interface RagAnswer {
  answer: string;
  grounded: boolean;
  sources: { doc_id: string; title: string; score: number }[];
}
