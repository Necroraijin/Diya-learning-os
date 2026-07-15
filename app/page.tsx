"use client";

import React from "react";
import { LearningPlatformProvider, useLearningPlatform } from "../lib/LearningPlatformContext";
import LandingView from "../components/LandingView";
import AuthView from "../components/AuthView";
import OnboardingView from "../components/OnboardingView";
import DashboardView from "../components/DashboardView";

function MainContent() {
  const { activeView } = useLearningPlatform();

  switch (activeView) {
    case "landing":
      return <LandingView />;
    case "auth":
      return <AuthView />;
    case "onboarding":
      return <OnboardingView />;
    case "dashboard":
      return <DashboardView />;
    default:
      return <LandingView />;
  }
}

export default function Home() {
  return (
    <LearningPlatformProvider>
      <MainContent />
    </LearningPlatformProvider>
  );
}
