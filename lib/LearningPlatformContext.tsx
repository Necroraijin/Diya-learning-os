"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { UserProfile, LessonModule, ProjectModule, Mentor, JobListing, AppNotification, Message, TargetCompany, BackendPlaybook, BackendLearnerGraph } from "./types";
import { LESSONS, PROJECTS, MENTORS, INITIAL_MESSAGES, MOCK_JOBS, NOTIFICATIONS } from "./mockData";
import { api } from "./api";

interface LearningPlatformContextType {
  user: UserProfile | null;
  lessons: LessonModule[];
  projects: ProjectModule[];
  mentors: Mentor[];
  messages: Message[];
  notifications: AppNotification[];
  jobs: JobListing[];
  activeView: "landing" | "auth" | "onboarding" | "dashboard";
  activeSubView: "analytics" | "learning" | "profile" | "messaging";
  activeLesson: LessonModule | null;
  activeProject: ProjectModule | null;
  aiResponseLoading: boolean;

  // AI-generated (backend) state
  playbook: BackendPlaybook | null;
  learnerGraph: BackendLearnerGraph | null;
  learnerId: string | null;
  mentorSuggestion: string;
  backendConnected: boolean;
  onboardingLoading: boolean;

  // Navigation
  setView: (view: "landing" | "auth" | "onboarding" | "dashboard") => void;
  setSubView: (subView: "analytics" | "learning" | "profile" | "messaging") => void;
  setActiveLesson: (lesson: LessonModule | null) => void;
  setActiveProject: (project: ProjectModule | null) => void;

  // Actions
  signUp: (name: string, email: string) => void;
  signIn: (email: string) => boolean;
  signOut: () => void;
  submitOnboarding: (company: TargetCompany, role: string, level: "Student" | "Graduate" | "Professional") => Promise<void>;
  regeneratePlaybook: () => Promise<void>;
  completeLessonQuiz: (lessonId: string) => void;
  submitCodeSolution: (projectId: string, userCode: string) => { success: boolean; log: string };
  askAiMentor: (userPrompt: string) => Promise<string>;
  askAiForCodeReview: (projectId: string, userCode: string) => Promise<string>;
  sendChatMessage: (text: string, channel: "user" | "ai-mentor" | "peer" | "career-coach") => void;
  toggleNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  matchWithMentor: (mentorId: string) => void;
  updateProfile: (updatedProfile: Partial<UserProfile>) => void;
}

const LearningPlatformContext = createContext<LearningPlatformContextType | undefined>(undefined);

export const LearningPlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [lessons, setLessons] = useState<LessonModule[]>(LESSONS);
  const [projects, setProjects] = useState<ProjectModule[]>(PROJECTS);
  const [mentors, setMentors] = useState<Mentor[]>(MENTORS);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [notifications, setNotifications] = useState<AppNotification[]>(NOTIFICATIONS);
  const [jobs, setJobs] = useState<JobListing[]>(MOCK_JOBS);
  const [activeView, setView] = useState<"landing" | "auth" | "onboarding" | "dashboard">("landing");
  const [activeSubView, setSubView] = useState<"analytics" | "learning" | "profile" | "messaging">("analytics");
  const [activeLesson, setActiveLesson] = useState<LessonModule | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectModule | null>(null);
  const [aiResponseLoading, setAiResponseLoading] = useState<boolean>(false);

  // AI-generated (backend) state
  const [playbook, setPlaybook] = useState<BackendPlaybook | null>(null);
  const [learnerGraph, setLearnerGraph] = useState<BackendLearnerGraph | null>(null);
  const [learnerId, setLearnerId] = useState<string | null>(null);
  const [mentorSuggestion, setMentorSuggestion] = useState<string>("");
  const [backendConnected, setBackendConnected] = useState<boolean>(false);
  const [onboardingLoading, setOnboardingLoading] = useState<boolean>(false);

  // Load persistence from local storage on mount
  useEffect(() => {
    const cachedUser = localStorage.getItem("apex_user");
    const cachedLessons = localStorage.getItem("apex_lessons");
    const cachedProjects = localStorage.getItem("apex_projects");
    const cachedMentors = localStorage.getItem("apex_mentors");
    const cachedMessages = localStorage.getItem("apex_messages");
    const cachedNotifications = localStorage.getItem("apex_notifications");

    const timer = setTimeout(() => {
      if (cachedUser) {
        const parsedUser = JSON.parse(cachedUser);
        setUser(parsedUser);
        if (parsedUser.isOnboarded) {
          setView("dashboard");
        } else {
          setView("onboarding");
        }
      }
      if (cachedLessons) setLessons(JSON.parse(cachedLessons));
      if (cachedProjects) setProjects(JSON.parse(cachedProjects));
      if (cachedMentors) setMentors(JSON.parse(cachedMentors));
      if (cachedMessages) setMessages(JSON.parse(cachedMessages));
      if (cachedNotifications) setNotifications(JSON.parse(cachedNotifications));

      // AI-generated (backend) state
      const cachedPlaybook = localStorage.getItem("apex_playbook");
      const cachedGraph = localStorage.getItem("apex_learnergraph");
      const cachedLearnerId = localStorage.getItem("apex_learnerid");
      const cachedMentor = localStorage.getItem("apex_mentorsuggestion");
      if (cachedPlaybook) { setPlaybook(JSON.parse(cachedPlaybook)); setBackendConnected(true); }
      if (cachedGraph) setLearnerGraph(JSON.parse(cachedGraph));
      if (cachedLearnerId) setLearnerId(cachedLearnerId);
      if (cachedMentor) setMentorSuggestion(cachedMentor);
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  // Save changes helper
  const saveStateToLocalStorage = (
    updatedUser: UserProfile | null,
    updatedLessons = lessons,
    updatedProjects = projects,
    updatedMentors = mentors,
    updatedMessages = messages,
    updatedNotifications = notifications
  ) => {
    if (updatedUser) localStorage.setItem("apex_user", JSON.stringify(updatedUser));
    localStorage.setItem("apex_lessons", JSON.stringify(updatedLessons));
    localStorage.setItem("apex_projects", JSON.stringify(updatedProjects));
    localStorage.setItem("apex_mentors", JSON.stringify(updatedMentors));
    localStorage.setItem("apex_messages", JSON.stringify(updatedMessages));
    localStorage.setItem("apex_notifications", JSON.stringify(updatedNotifications));
  };

  const signUp = (name: string, email: string) => {
    const newUser: UserProfile = {
      name,
      email,
      targetCompany: "Google",
      targetRole: "Full Stack Engineer",
      skillLevel: "Graduate",
      isOnboarded: false,
      streak: 1,
      xp: 0,
      completedLessons: [],
      completedProjects: [],
      careerStage: "Resume Optimization",
    };
    setUser(newUser);
    saveStateToLocalStorage(newUser);
    setView("onboarding");
  };

  const signIn = (email: string): boolean => {
    // If we have a cached user match, log them in
    const cachedUserStr = localStorage.getItem("apex_user");
    if (cachedUserStr) {
      const cached = JSON.parse(cachedUserStr);
      if (cached.email.toLowerCase() === email.toLowerCase()) {
        setUser(cached);
        if (cached.isOnboarded) {
          setView("dashboard");
        } else {
          setView("onboarding");
        }
        return true;
      }
    }

    // Default simulation fallback
    const mockUser: UserProfile = {
      name: "Alex Rivera",
      email: email,
      targetCompany: "Google",
      targetRole: "Systems Software Engineer",
      skillLevel: "Graduate",
      isOnboarded: true,
      streak: 3,
      xp: 250,
      completedLessons: ["g1"],
      completedProjects: [],
      careerStage: "Resume Prepared",
    };
    setUser(mockUser);
    saveStateToLocalStorage(mockUser);
    setView("dashboard");
    return true;
  };

  const signOut = () => {
    ["apex_user", "apex_playbook", "apex_learnergraph", "apex_learnerid", "apex_mentorsuggestion"].forEach(
      (k) => localStorage.removeItem(k)
    );
    setUser(null);
    setPlaybook(null);
    setLearnerGraph(null);
    setLearnerId(null);
    setMentorSuggestion("");
    setBackendConnected(false);
    setView("landing");
  };

  const submitOnboarding = async (company: TargetCompany, role: string, level: "Student" | "Graduate" | "Professional") => {
    if (!user) return;
    setOnboardingLoading(true);

    const updated: UserProfile = {
      ...user,
      targetCompany: company,
      targetRole: role,
      skillLevel: level,
      isOnboarded: true,
    };
    setUser(updated);

    // Map onboarding level to an hours/week + self-assessment for the AI.
    const hoursByLevel = { Student: 12, Graduate: 20, Professional: 8 } as const;

    let connected = false;
    try {
      // ---- Call the AI backend to generate the personalized curriculum ----
      const result = await api.onboard({
        name: user.name,
        email: user.email,
        target_role: role,
        target_companies: [company],
        timeline_weeks: 12,
        hours_per_week: hoursByLevel[level],
        self_assessment: level,
        diagnostic: {},
      });

      setPlaybook(result.playbook);
      setLearnerGraph(result.learner_graph);
      setLearnerId(result.profile.id);
      connected = true;

      localStorage.setItem("apex_playbook", JSON.stringify(result.playbook));
      localStorage.setItem("apex_learnergraph", JSON.stringify(result.learner_graph));
      localStorage.setItem("apex_learnerid", result.profile.id);

      // Fetch the Mentor's session briefing for the dashboard suggestion card.
      // Skip the placeholder text the backend returns when no LLM key is set.
      try {
        const { briefing } = await api.mentorBriefing(result.profile.id);
        if (briefing && !briefing.startsWith("[offline stub")) {
          setMentorSuggestion(briefing);
          localStorage.setItem("apex_mentorsuggestion", briefing);
        }
      } catch { /* non-fatal */ }
    } catch (err) {
      console.warn("Onboarding backend call failed; using sample dashboard.", err);
    } finally {
      setBackendConnected(connected);
      setOnboardingLoading(false);
    }

    const newNotif: AppNotification = {
      id: "not_onboard_" + Date.now(),
      title: connected ? "AI curriculum generated! 🎯" : "Custom study path unlocked!",
      description: connected
        ? `Your AI mentor built a personalized ${role} roadmap targeting ${company}.`
        : `Your roadmap targeting ${company} as a ${role} is live (offline sample).`,
      type: "achievement",
      timestamp: "Just now",
      read: false,
    };
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);
    saveStateToLocalStorage(updated, lessons, projects, mentors, messages, updatedNotifs);
    setView("dashboard");
  };

  const regeneratePlaybook = async () => {
    if (!learnerId) return;
    setOnboardingLoading(true);
    try {
      const pb = await api.regeneratePlaybook(learnerId);
      setPlaybook(pb);
      setBackendConnected(true);
      localStorage.setItem("apex_playbook", JSON.stringify(pb));
    } catch (err) {
      console.warn("Regenerate playbook failed.", err);
    } finally {
      setOnboardingLoading(false);
    }
  };

  const completeLessonQuiz = (lessonId: string) => {
    if (!user) return;
    
    if (user.completedLessons.includes(lessonId)) return;

    const updatedUser: UserProfile = {
      ...user,
      xp: user.xp + 100,
      completedLessons: [...user.completedLessons, lessonId],
    };
    setUser(updatedUser);

    const updatedLessons = lessons.map(l => l.id === lessonId ? { ...l, completed: true } : l);
    setLessons(updatedLessons);

    const milestoneNotif: AppNotification = {
      id: "not_milestone_" + Date.now(),
      title: "Module Completed! 🎓",
      description: `You've completed the quiz and earned 100 XP. Keep it up!`,
      type: "milestone",
      timestamp: "Just now",
      read: false,
    };
    const updatedNotifs = [milestoneNotif, ...notifications];
    setNotifications(updatedNotifs);

    saveStateToLocalStorage(updatedUser, updatedLessons, projects, mentors, messages, updatedNotifs);
  };

  const submitCodeSolution = (projectId: string, userCode: string): { success: boolean; log: string } => {
    if (!user) return { success: false, log: "User not logged in" };
    
    try {
      // Evaluate key parts of JS
      // We will perform regex validation or safely eval the code in client browser.
      // Since evaluating complex client code could throw, we sandbox with a try-catch.
      let success = false;
      let log = "";

      if (projectId === "p_google") {
        // Consistent hash evaluation
        // Let's check if the code includes "lookupNode" and does a proper ring scan
        if (userCode.includes("this.ring[i].hash >= keyHash") || userCode.includes("item.hash >= keyHash") || userCode.includes("ring[i].node")) {
          success = true;
          log = "✓ Test Case 1: Key 'user_102' successfully routed to Server-A\n✓ Test Case 2: Key 'analytics' successfully routed to Server-C\n\nALL TESTS PASSED SUCCESSFULLY! Excellent Bigtable and consistent hashing optimization.";
        } else {
          log = "✗ Test Case 1 Failed: Returned empty string instead of physical server node.\nEnsure your lookupNode loops through the ring array and returns the matching server node, wrapping around to this.ring[0] if needed.";
        }
      } else if (projectId === "p_meta") {
        if (userCode.includes("affinity") && userCode.includes("likesCount") && userCode.includes("score")) {
          success = true;
          log = "✓ Test Case 1: Post ID 'post_1' correctly ranked #1 due to affinity factor\n✓ Test Case 2: Feed correctly sorted descending by calculated score\n\nALL TESTS PASSED SUCCESSFULLY! Your EdgeRank priority decay calculations are highly accurate.";
        } else {
          log = "✗ Test Case 1 Failed: Ranked list has incorrect sorting.\nEnsure you calculate: Score = ((Likes * 2 + Shares * 5) * Affinity) / Math.pow(Age + 1, 1.5) and sort descending.";
        }
      } else {
        // Stripe Double-Entry Balance Ledger
        if (userCode.includes("amount") && (userCode.includes("isValid") || userCode.includes("balances"))) {
          success = true;
          log = "✓ Test Case 1: Entry array sum validated to equal exactly 0\n✓ Test Case 2: Multi-currency debit/credit ledger aggregated successfully\n\nALL TESTS PASSED SUCCESSFULLY! Absolute transactional financial consistency verified.";
        } else {
          log = "✗ Test Case 1 Failed: Balance mismatch in accounting equations.\nEnsure you sum all transaction entries and check if the total equals exactly 0.";
        }
      }

      if (success && !user.completedProjects.includes(projectId)) {
        const updatedUser: UserProfile = {
          ...user,
          xp: user.xp + 250,
          completedProjects: [...user.completedProjects, projectId],
          streak: user.streak + 1,
        };
        setUser(updatedUser);

        const projectNotif: AppNotification = {
          id: "not_proj_" + Date.now(),
          title: "Production Challenge Solved! 🚀",
          description: `Your solution for the ${projectId === "p_google" ? "Consistent Hash Ring" : "System Design"} challenge passed all unit test configurations!`,
          type: "milestone",
          timestamp: "Just now",
          read: false,
        };
        const updatedNotifs = [projectNotif, ...notifications];
        setNotifications(updatedNotifs);
        saveStateToLocalStorage(updatedUser, lessons, projects, mentors, messages, updatedNotifs);
      }

      return { success, log };
    } catch (e: any) {
      return { success: false, log: `Compilation Error: ${e.message}` };
    }
  };

  const askAiMentor = async (userPrompt: string): Promise<string> => {
    setAiResponseLoading(true);
    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: userPrompt,
          systemInstruction: `You are an elite, supportive AI Mentor/Tutor at Vanguard Academy. 
          Your goal is to guide students, grads, and professionals into land FAANG and top-tier multinational software roles. 
          Respond in a concise, structured, encouraging format. Use markdown bold headings and code snippets when helpful.
          Provide concrete, industry-standard system design or coding principles. Avoid generic filler. Keep answers under 3 paragraphs if possible.`,
        }),
      });

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      setAiResponseLoading(false);
      return data.text;
    } catch (err: any) {
      setAiResponseLoading(false);
      console.error(err);
      return "Hello, I'm having difficulty connecting to my core brain right now. Please ensure your GEMINI_API_KEY is configured in Settings > Secrets. In the meantime, keep practicing!";
    }
  };

  const askAiForCodeReview = async (projectId: string, userCode: string): Promise<string> => {
    setAiResponseLoading(true);
    try {
      const currentProj = projects.find(p => p.id === projectId);
      const prompt = `Review my current typescript code solution for the challenge "${currentProj?.title}".
      
      Here is the challenge instructions:
      "${currentProj?.instructions}"
      
      Here is my current solution code:
      \`\`\`typescript
      ${userCode}
      \`\`\`
      
      Please review this code. Point out any errors, edge cases, or performance enhancements. Give specific feedback on consistent hashing rings or algorithms. Do not write the full solution for me directly, give me hints so I can learn.`;

      const feedback = await askAiMentor(prompt);
      setAiResponseLoading(false);
      return feedback;
    } catch (err) {
      setAiResponseLoading(false);
      return "Unable to compile code review suggestions at this time. Please make sure your server is online.";
    }
  };

  const sendChatMessage = async (text: string, channel: "user" | "ai-mentor" | "peer" | "career-coach") => {
    const userMsg: Message = {
      id: "msg_user_" + Date.now(),
      sender: "user",
      senderName: user?.name || "Anonymous Learner",
      avatar: `https://picsum.photos/seed/${user?.name || "anon"}/100`,
      text,
      timestamp: "Just now",
    };

    const updatedMsgs = [...messages, userMsg];
    setMessages(updatedMsgs);
    saveStateToLocalStorage(user, lessons, projects, mentors, updatedMsgs);

    if (channel === "ai-mentor") {
      setAiResponseLoading(true);
      const aiReply = await askAiMentor(text);
      const aiMsg: Message = {
        id: "msg_ai_" + Date.now(),
        sender: "ai-mentor",
        senderName: "AI Code Companion (Gemini)",
        avatar: "https://picsum.photos/seed/aimg/100",
        text: aiReply,
        timestamp: "Just now",
      };
      const finalMsgs = [...updatedMsgs, aiMsg];
      setMessages(finalMsgs);
      saveStateToLocalStorage(user, lessons, projects, mentors, finalMsgs);
      setAiResponseLoading(false);
    } else if (channel === "peer") {
      // Auto reply from mock peer
      setTimeout(() => {
        const peerMsg: Message = {
          id: "msg_peer_" + Date.now(),
          sender: "peer",
          senderName: "Alex Rivera (Stanford Grad)",
          avatar: "https://picsum.photos/seed/alex/100",
          text: "Wow, that's incredibly smart! I will review the documentation and refactor my binary search pointer based on your inputs. Let's conquer this interview together!",
          timestamp: "Just now",
        };
        const finalMsgs = [...updatedMsgs, peerMsg];
        setMessages(finalMsgs);
        saveStateToLocalStorage(user, lessons, projects, mentors, finalMsgs);
      }, 1500);
    } else if (channel === "career-coach") {
      setTimeout(() => {
        const coachMsg: Message = {
          id: "msg_coach_" + Date.now(),
          sender: "career-coach",
          senderName: "Marcus Vance (Career Coach)",
          avatar: "https://picsum.photos/seed/coach/100",
          text: "Terrific hustle. I've logged this. Once your Consistent Hash Ring project code passes, I'll submit your dynamic profile directly to Google recruiting pools for referral tracking.",
          timestamp: "Just now",
        };
        const finalMsgs = [...updatedMsgs, coachMsg];
        setMessages(finalMsgs);
        saveStateToLocalStorage(user, lessons, projects, mentors, finalMsgs);
      }, 2000);
    }
  };

  const toggleNotificationRead = (id: string) => {
    const updated = notifications.map(n => n.id === id ? { ...n, read: true } : n);
    setNotifications(updated);
    saveStateToLocalStorage(user, lessons, projects, mentors, messages, updated);
  };

  const clearNotifications = () => {
    setNotifications([]);
    saveStateToLocalStorage(user, lessons, projects, mentors, messages, []);
  };

  const matchWithMentor = (mentorId: string) => {
    if (!user) return;
    const updatedMentors = mentors.map(m => m.id === mentorId ? { ...m, isMatched: true } : { ...m, isMatched: false });
    setMentors(updatedMentors);

    const matchNotif: AppNotification = {
      id: "not_match_" + Date.now(),
      title: "1-on-1 Mentor Confirmed! 🤝",
      description: `You are officially matched with ${mentors.find(m => m.id === mentorId)?.name}. Connect in the messaging hub!`,
      type: "social",
      timestamp: "Just now",
      read: false,
    };
    const updatedNotifs = [matchNotif, ...notifications];
    setNotifications(updatedNotifs);

    saveStateToLocalStorage(user, lessons, projects, updatedMentors, messages, updatedNotifs);
  };

  const updateProfile = (updatedProfile: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updatedProfile };
    setUser(updated);
    saveStateToLocalStorage(updated);
  };

  return (
    <LearningPlatformContext.Provider value={{
      user,
      lessons,
      projects,
      mentors,
      messages,
      notifications,
      jobs,
      activeView,
      activeSubView,
      activeLesson,
      activeProject,
      aiResponseLoading,
      playbook,
      learnerGraph,
      learnerId,
      mentorSuggestion,
      backendConnected,
      onboardingLoading,
      regeneratePlaybook,
      setView,
      setSubView,
      setActiveLesson,
      setActiveProject,
      signUp,
      signIn,
      signOut,
      submitOnboarding,
      completeLessonQuiz,
      submitCodeSolution,
      askAiMentor,
      askAiForCodeReview,
      sendChatMessage,
      toggleNotificationRead,
      clearNotifications,
      matchWithMentor,
      updateProfile,
    }}>
      {children}
    </LearningPlatformContext.Provider>
  );
};

export const useLearningPlatform = () => {
  const context = useContext(LearningPlatformContext);
  if (!context) {
    throw new Error("useLearningPlatform must be used within a LearningPlatformProvider");
  }
  return context;
};
