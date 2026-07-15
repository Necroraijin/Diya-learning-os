"""Curriculum Agent — generates & re-plans playbooks from Role Blueprints.

LangGraph flow:  analyze_gaps -> map_blueprint -> sequence -> enrich
The blueprint guarantees a valid, curated backbone; the LLM personalises
rationales and ordering within it (PRD §5.1.2).
"""

from __future__ import annotations

from typing import TypedDict

from langgraph.graph import END, StateGraph

from ..data import models as m
from ..data.seed import get_blueprint
from .base import complete_json


class _CurriculumState(TypedDict, total=False):
    profile: m.LearnerProfile
    graph: m.LearnerGraph
    blueprint: m.RoleBlueprint
    gaps: list[str]
    ordered_project_keys: list[str]
    items: list[m.PlaybookItem]


# --------------------------------- nodes ----------------------------------- #


def _analyze_gaps(state: _CurriculumState) -> dict:
    blueprint = get_blueprint(state["profile"].target_role)
    known = {
        s.name.lower()
        for s in state["graph"].skills
        if s.level in ("intermediate", "advanced")
    }
    gaps = [s for s in blueprint.core_skills if s.lower() not in known]
    return {"blueprint": blueprint, "gaps": gaps or blueprint.core_skills}


def _map_blueprint(state: _CurriculumState) -> dict:
    """Order projects so the ones covering the biggest gaps come first."""
    gaps = {g.lower() for g in state["gaps"]}
    scored = []
    for proj in state["blueprint"].projects:
        overlap = sum(1 for s in proj.skills if s.lower() in gaps)
        scored.append((overlap, proj.key))
    scored.sort(key=lambda x: -x[0])
    return {"ordered_project_keys": [k for _, k in scored]}


def _sequence(state: _CurriculumState) -> dict:
    """Interleave theory -> project -> interview checkpoints (PRD §5.1.2)."""
    blueprint = state["blueprint"]
    by_key = {p.key: p for p in blueprint.projects}
    hours = max(1, state["profile"].hours_per_week)
    items: list[m.PlaybookItem] = []

    for idx, key in enumerate(state["ordered_project_keys"]):
        proj = by_key[key]
        items.append(
            m.PlaybookItem(
                type=m.PlaybookItemType.theory,
                title=f"Theory: foundations for {proj.title}",
                skills=proj.skills,
                estimated_hours=round(hours * 0.4, 1),
                rationale=f"Just-in-time theory before building {proj.title}.",
                status="active" if idx == 0 else "locked",
            )
        )
        items.append(
            m.PlaybookItem(
                type=m.PlaybookItemType.project,
                title=proj.title,
                skills=proj.skills,
                estimated_hours=round(hours * 1.5, 1),
                rationale="Build the artifact a hiring manager expects to see.",
            )
        )
        items.append(
            m.PlaybookItem(
                type=m.PlaybookItemType.interview,
                title=f"Checkpoint interview: {proj.title}",
                skills=proj.interview_signals,
                estimated_hours=0.5,
                rationale="Verify depth and rehearse articulating your work.",
            )
        )

    items.append(
        m.PlaybookItem(
            type=m.PlaybookItemType.checkpoint,
            title="Readiness review",
            estimated_hours=0.5,
            rationale="Honest assessment against the target role loop.",
        )
    )
    return {"items": items}


async def _enrich(state: _CurriculumState) -> dict:
    """Optionally rewrite rationales in the learner's context (LLM; stub-safe)."""
    profile = state["profile"]
    titles = [it.title for it in state["items"]]
    enriched = await complete_json(
        system=(
            "You are the DIYA Curriculum Agent. Given a learner and a list of "
            "playbook step titles, return JSON {\"rationales\": [str, ...]} with one "
            "short, specific, motivating rationale per step, in order."
        ),
        user=(
            f"Learner: {profile.name}, target role {profile.target_role}, "
            f"{profile.hours_per_week}h/week, targeting {profile.target_companies}. "
            f"Steps: {titles}"
        ),
        fallback=None,
    )
    if isinstance(enriched, dict):
        rationales = enriched.get("rationales", [])
        for item, rat in zip(state["items"], rationales):
            if isinstance(rat, str) and rat.strip():
                item.rationale = rat.strip()
    return {"items": state["items"]}


# ------------------------------- compiled graph ---------------------------- #


def _build() -> "StateGraph":
    g = StateGraph(_CurriculumState)
    g.add_node("analyze_gaps", _analyze_gaps)
    g.add_node("map_blueprint", _map_blueprint)
    g.add_node("sequence", _sequence)
    g.add_node("enrich", _enrich)
    g.set_entry_point("analyze_gaps")
    g.add_edge("analyze_gaps", "map_blueprint")
    g.add_edge("map_blueprint", "sequence")
    g.add_edge("sequence", "enrich")
    g.add_edge("enrich", END)
    return g.compile()


_GRAPH = _build()


async def generate_playbook(
    profile: m.LearnerProfile, graph: m.LearnerGraph
) -> m.Playbook:
    result = await _GRAPH.ainvoke({"profile": profile, "graph": graph})
    return m.Playbook(
        learner_id=profile.id,
        role=profile.target_role,
        items=result["items"],
    )
