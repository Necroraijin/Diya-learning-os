"""Learner Graph service — builds and maintains the structured learner profile.

Every interaction feeds this graph (PRD §5.1.4). Today it lives in-memory behind
the LearnerRepository; the Neo4j implementation plugs in at that seam.
"""

from __future__ import annotations

from ..data import models as m
from ..data.seed import get_blueprint

# Self-assessment answers map to a starting confidence on a skill.
_LEVEL_FROM_SCORE = {0: "unknown", 1: "beginner", 2: "intermediate", 3: "advanced"}


def build_initial_graph(
    profile: m.LearnerProfile, diagnostic: dict[str, int] | None = None
) -> m.LearnerGraph:
    """Create the Learner Graph from onboarding + a short diagnostic.

    `diagnostic` maps a skill name -> self/assessed score 0..3.
    """
    blueprint = get_blueprint(profile.target_role)
    diagnostic = diagnostic or {}

    skills: list[m.SkillNode] = []
    for skill in blueprint.core_skills:
        score = int(diagnostic.get(skill, 0))
        skills.append(
            m.SkillNode(
                name=skill,
                level=_LEVEL_FROM_SCORE.get(score, "unknown"),  # type: ignore[arg-type]
                confidence=min(1.0, score / 3),
                evidence=["diagnostic"] if skill in diagnostic else [],
            )
        )

    gaps = [
        s.name for s in skills if s.level in ("unknown", "beginner")
    ]
    return m.LearnerGraph(learner_id=profile.id, skills=skills, gaps=gaps)


def record_stuck_point(graph: m.LearnerGraph, reason: str) -> m.LearnerGraph:
    if reason and reason not in graph.stuck_points:
        graph.stuck_points.append(reason)
    return graph
