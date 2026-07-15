"""Domain models — the vocabulary of the platform (PRD §5)."""

from __future__ import annotations

from datetime import datetime, timezone
from enum import Enum
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, Field


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _id(prefix: str) -> str:
    return f"{prefix}_{uuid4().hex[:12]}"


# --------------------------------------------------------------------------- #
#  Learner Graph (PRD §5.1.1 / §5.1.4)
# --------------------------------------------------------------------------- #

SkillLevel = Literal["unknown", "beginner", "intermediate", "advanced"]


class SkillNode(BaseModel):
    name: str
    level: SkillLevel = "unknown"
    confidence: float = 0.0  # 0..1, how sure we are of `level`
    evidence: list[str] = Field(default_factory=list)


class LearnerProfile(BaseModel):
    id: str = Field(default_factory=lambda: _id("usr"))
    name: str
    email: str
    target_role: str
    target_companies: list[str] = Field(default_factory=list)
    timeline_weeks: int = 12
    hours_per_week: int = 8
    self_assessment: str = ""
    created_at: datetime = Field(default_factory=_now)


class LearnerGraph(BaseModel):
    """Structured profile of known skills, gaps and pace (PRD §5.1.1)."""

    learner_id: str
    skills: list[SkillNode] = Field(default_factory=list)
    gaps: list[str] = Field(default_factory=list)
    pace: Literal["slow", "steady", "fast"] = "steady"
    stuck_points: list[str] = Field(default_factory=list)
    updated_at: datetime = Field(default_factory=_now)


# --------------------------------------------------------------------------- #
#  Curriculum: Role Blueprints & Playbooks (PRD §5.1.2)
# --------------------------------------------------------------------------- #


class BlueprintProject(BaseModel):
    key: str
    title: str
    skills: list[str]
    interview_signals: list[str] = Field(default_factory=list)


class RoleBlueprint(BaseModel):
    """Human-curated ground truth per role; the AI personalises WITHIN it."""

    role: str
    summary: str
    core_skills: list[str]
    projects: list[BlueprintProject]
    interview_loop: list[str] = Field(default_factory=list)


class PlaybookItemType(str, Enum):
    project = "project"
    theory = "theory"
    interview = "interview"
    checkpoint = "checkpoint"


class PlaybookItem(BaseModel):
    id: str = Field(default_factory=lambda: _id("item"))
    type: PlaybookItemType
    title: str
    rationale: str = ""
    skills: list[str] = Field(default_factory=list)
    estimated_hours: float = 0
    status: Literal["locked", "active", "done"] = "locked"


class Playbook(BaseModel):
    id: str = Field(default_factory=lambda: _id("pb"))
    learner_id: str
    role: str
    items: list[PlaybookItem] = Field(default_factory=list)
    generated_at: datetime = Field(default_factory=_now)
    version: int = 1


# --------------------------------------------------------------------------- #
#  Theory library (PRD §5.3)
# --------------------------------------------------------------------------- #


class TheoryDoc(BaseModel):
    id: str
    title: str
    content: str
    roles: list[str] = Field(default_factory=list)
    skills: list[str] = Field(default_factory=list)
    interview_frequency: Literal["low", "medium", "high"] = "medium"


# --------------------------------------------------------------------------- #
#  Code review (PRD §5.2.2)
# --------------------------------------------------------------------------- #


class Annotation(BaseModel):
    line: int | None = None
    severity: Literal["blocking", "advisory"] = "advisory"
    category: Literal["error", "quality", "concept", "security"] = "quality"
    message: str
    why: str = ""
    theory_link: str | None = None


class CodeReview(BaseModel):
    id: str = Field(default_factory=lambda: _id("rev"))
    learner_id: str
    project_key: str
    annotations: list[Annotation] = Field(default_factory=list)
    passes_milestone: bool = False
    summary: str = ""
    created_at: datetime = Field(default_factory=_now)


# --------------------------------------------------------------------------- #
#  Voice interview (PRD §5.4)
# --------------------------------------------------------------------------- #

InterviewMode = Literal["technical", "behavioral", "system_design"]


class InterviewTurn(BaseModel):
    role: Literal["interviewer", "candidate"]
    text: str
    at: datetime = Field(default_factory=_now)


class InterviewRubric(BaseModel):
    communication: float = 0
    problem_solving: float = 0
    technical_correctness: float = 0
    handling_hints: float = 0
    time_management: float = 0

    @property
    def overall(self) -> float:
        vals = [
            self.communication,
            self.problem_solving,
            self.technical_correctness,
            self.handling_hints,
            self.time_management,
        ]
        return round(sum(vals) / len(vals), 2)


class InterviewSession(BaseModel):
    id: str = Field(default_factory=lambda: _id("intv"))
    learner_id: str
    mode: InterviewMode = "technical"
    role: str = ""
    company_style: str | None = None
    transcript: list[InterviewTurn] = Field(default_factory=list)
    stage_index: int = 0
    stages: list[str] = Field(default_factory=list)
    rubric: InterviewRubric | None = None
    status: Literal["active", "completed"] = "active"
    created_at: datetime = Field(default_factory=_now)


# --------------------------------------------------------------------------- #
#  Readiness score (PRD §5.4.3)
# --------------------------------------------------------------------------- #


class ReadinessScore(BaseModel):
    learner_id: str
    role: str
    score: float  # 0..100
    weakest_area: str = ""
    breakdown: dict[str, float] = Field(default_factory=dict)
    updated_at: datetime = Field(default_factory=_now)
