"""Readiness Score — the platform's headline metric (PRD §5.4.3).

Aggregates signal from interviews, playbook progress and the learner graph into a
0-100 role-readiness score with the weakest area surfaced.
"""

from __future__ import annotations

from ..data import models as m
from ..data.repositories import (
    get_interview_repo,
    get_learner_repo,
    get_playbook_repo,
)

# Weights across the three evidence sources.
_W_INTERVIEW = 0.5
_W_PROJECTS = 0.3
_W_SKILLS = 0.2


def compute_readiness(learner_id: str, role: str) -> m.ReadinessScore:
    interviews = get_interview_repo().for_learner(learner_id)
    playbook = get_playbook_repo().get_for_learner(learner_id)
    graph = get_learner_repo().get_graph(learner_id)

    # --- interview signal: mean overall rubric (0..5 -> 0..100) ---
    scored = [s.rubric for s in interviews if s.rubric is not None]
    interview_pct = (
        sum(r.overall for r in scored) / len(scored) / 5 * 100 if scored else 0.0
    )

    # --- project signal: % of playbook projects completed ---
    project_pct = 0.0
    if playbook:
        projects = [i for i in playbook.items if i.type == m.PlaybookItemType.project]
        done = [i for i in projects if i.status == "done"]
        project_pct = (len(done) / len(projects) * 100) if projects else 0.0

    # --- skill signal: mean skill confidence from the learner graph ---
    skill_pct = 0.0
    if graph and graph.skills:
        skill_pct = sum(s.confidence for s in graph.skills) / len(graph.skills) * 100

    score = round(
        _W_INTERVIEW * interview_pct
        + _W_PROJECTS * project_pct
        + _W_SKILLS * skill_pct,
        1,
    )

    breakdown = {
        "interviews": round(interview_pct, 1),
        "projects": round(project_pct, 1),
        "skills": round(skill_pct, 1),
    }
    weakest = min(breakdown, key=breakdown.get) if breakdown else ""

    return m.ReadinessScore(
        learner_id=learner_id,
        role=role,
        score=score,
        weakest_area=weakest,
        breakdown=breakdown,
    )
