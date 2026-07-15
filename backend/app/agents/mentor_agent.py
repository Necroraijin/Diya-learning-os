"""Mentor Agent — proactive, stateful companion (PRD §5.1.3).

Chat is a small RAG-grounded LangGraph (retrieve -> respond). Briefings and
stuck-detection are exposed as direct helpers the API/scheduler can call.
"""

from __future__ import annotations

from typing import TypedDict

from langgraph.graph import END, StateGraph

from ..data import models as m
from ..llm import Message, get_provider
from ..rag import get_rag_pipeline
from ..rag.retriever import Retriever

_MENTOR_SYSTEM = (
    "You are the DIYA Mentor, a proactive AI technical mentor who knows this "
    "learner deeply. You are encouraging but honest. You never dump full answers "
    "— you use a hint ladder (nudge -> concept -> pseudocode -> worked example). "
    "Ground your reply in the provided context when relevant. Keep it under three "
    "short paragraphs."
)


class _ChatState(TypedDict, total=False):
    profile: m.LearnerProfile
    graph: m.LearnerGraph
    message: str
    context: str
    reply: str


async def _retrieve(state: _ChatState) -> dict:
    hits = await Retriever().retrieve(state["message"], k=3)
    ctx = "\n\n".join(f"[{h.chunk.metadata.get('title','')}] {h.chunk.text}" for h in hits)
    return {"context": ctx}


async def _respond(state: _ChatState) -> dict:
    profile, graph = state["profile"], state["graph"]
    learner_ctx = (
        f"Learner {profile.name}, target {profile.target_role}. "
        f"Known gaps: {', '.join(graph.gaps) or 'none recorded'}. "
        f"Recent stuck-points: {', '.join(graph.stuck_points) or 'none'}."
    )
    reply = await get_provider().complete(
        [
            Message("system", _MENTOR_SYSTEM),
            Message("user",
                    f"{learner_ctx}\n\nRetrieved context:\n{state.get('context','')}\n\n"
                    f"Learner says: {state['message']}"),
        ],
        temperature=0.6,
    )
    return {"reply": reply}


def _build() -> "StateGraph":
    g = StateGraph(_ChatState)
    g.add_node("retrieve", _retrieve)
    g.add_node("respond", _respond)
    g.set_entry_point("retrieve")
    g.add_edge("retrieve", "respond")
    g.add_edge("respond", END)
    return g.compile()


_GRAPH = _build()


async def mentor_chat(
    profile: m.LearnerProfile, graph: m.LearnerGraph, message: str
) -> str:
    out = await _GRAPH.ainvoke(
        {"profile": profile, "graph": graph, "message": message}
    )
    return out["reply"]


async def session_briefing(profile: m.LearnerProfile, graph: m.LearnerGraph) -> str:
    """Session-start briefing referencing yesterday's stuck-point (PRD §5.1.3)."""
    stuck = graph.stuck_points[-1] if graph.stuck_points else None
    gaps = ", ".join(graph.gaps[:3]) or "the fundamentals"
    prompt = (
        f"Write a 2-3 sentence session-start briefing for {profile.name}. "
        + (f"Yesterday they got stuck on: {stuck}. Start there, then " if stuck else "")
        + f"guide them toward: {gaps}. Be specific and motivating."
    )
    return await get_provider().ask(_MENTOR_SYSTEM, prompt, temperature=0.6)


def detect_stuck(
    *, failed_runs: int = 0, idle_seconds: int = 0, repeated_error: str | None = None
) -> dict:
    """Heuristic stuck-detection (PRD §5.1.3).

    Returns {stuck: bool, reason: str, suggested_rung: str} where the rung is the
    lowest hint-ladder level to offer first.
    """
    reasons = []
    if failed_runs >= 3:
        reasons.append(f"{failed_runs} consecutive failed runs")
    if idle_seconds >= 15 * 60:
        reasons.append("long idle on the same file")
    if repeated_error:
        reasons.append(f"repeated error: {repeated_error}")

    stuck = bool(reasons)
    rung = "nudge"
    if failed_runs >= 5:
        rung = "pseudocode"
    elif failed_runs >= 3:
        rung = "concept"
    return {
        "stuck": stuck,
        "reason": "; ".join(reasons),
        "suggested_rung": rung if stuck else "none",
    }
