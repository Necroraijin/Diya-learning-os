"""Orchestrator — routes a request to the right specialist agent (PRD §7.1).

A LangGraph router classifies intent and dispatches to the Mentor, Curriculum or
Reviewer agent, giving the frontend a single "assistant" entrypoint.
"""

from __future__ import annotations

from typing import Any, TypedDict

from langgraph.graph import END, StateGraph

from ..data import models as m
from . import curriculum_agent, mentor_agent, reviewer_agent

_INTENTS = ("mentor", "curriculum", "review")


class _OrchestratorState(TypedDict, total=False):
    intent: str
    profile: m.LearnerProfile
    graph: m.LearnerGraph
    message: str
    code: str
    project_key: str
    result: Any
    handled_by: str


def _classify(state: _OrchestratorState) -> dict:
    if state.get("intent") in _INTENTS:
        return {}
    msg = (state.get("message") or "").lower()
    if state.get("code"):
        return {"intent": "review"}
    if any(w in msg for w in ("roadmap", "playbook", "plan", "curriculum", "what should i build")):
        return {"intent": "curriculum"}
    return {"intent": "mentor"}


def _route(state: _OrchestratorState) -> str:
    return state.get("intent", "mentor")


async def _mentor_node(state: _OrchestratorState) -> dict:
    reply = await mentor_agent.mentor_chat(
        state["profile"], state["graph"], state.get("message", "")
    )
    return {"result": {"reply": reply}, "handled_by": "mentor"}


async def _curriculum_node(state: _OrchestratorState) -> dict:
    pb = await curriculum_agent.generate_playbook(state["profile"], state["graph"])
    return {"result": pb.model_dump(mode="json"), "handled_by": "curriculum"}


async def _reviewer_node(state: _OrchestratorState) -> dict:
    review = await reviewer_agent.review_code(
        state["profile"].id, state.get("project_key", "adhoc"),
        state.get("code", ""), state.get("message", ""),
    )
    return {"result": review.model_dump(mode="json"), "handled_by": "review"}


def _build() -> "StateGraph":
    g = StateGraph(_OrchestratorState)
    g.add_node("classify", _classify)
    g.add_node("mentor", _mentor_node)
    g.add_node("curriculum", _curriculum_node)
    g.add_node("review", _reviewer_node)
    g.set_entry_point("classify")
    g.add_conditional_edges(
        "classify", _route,
        {"mentor": "mentor", "curriculum": "curriculum", "review": "review"},
    )
    for node in _INTENTS:
        g.add_edge(node, END)
    return g.compile()


_GRAPH = _build()


async def route_request(state: dict) -> dict:
    out = await _GRAPH.ainvoke(state)
    return {"handled_by": out.get("handled_by"), "result": out.get("result")}
