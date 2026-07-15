"""Request/response bodies for the API (kept separate from domain models)."""

from __future__ import annotations

from pydantic import BaseModel, Field


class OnboardingRequest(BaseModel):
    name: str
    email: str
    target_role: str = "Backend Engineer"
    target_companies: list[str] = Field(default_factory=list)
    timeline_weeks: int = 12
    hours_per_week: int = 8
    self_assessment: str = ""
    # skill name -> self/assessed score 0..3
    diagnostic: dict[str, int] = Field(default_factory=dict)


class MentorChatRequest(BaseModel):
    learner_id: str
    message: str


class StuckCheckRequest(BaseModel):
    failed_runs: int = 0
    idle_seconds: int = 0
    repeated_error: str | None = None


class ReviewRequest(BaseModel):
    learner_id: str
    project_key: str = "adhoc"
    code: str
    instructions: str = ""


class TheoryAskRequest(BaseModel):
    question: str
    level: str = "intermediate"
    role: str | None = None


class InterviewStartRequest(BaseModel):
    learner_id: str
    mode: str = "technical"  # technical | behavioral | system_design
    role: str = "Backend Engineer"
    company_style: str | None = None


class InterviewAnswerRequest(BaseModel):
    answer: str


class AssistantRequest(BaseModel):
    learner_id: str
    message: str = ""
    code: str | None = None
    project_key: str | None = None
    intent: str | None = None  # optional override: mentor|curriculum|review
