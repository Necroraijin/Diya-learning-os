"""Reviewer Agent — continuous AI code review (PRD §5.2.2).

LangGraph flow:  static_scan -> llm_review -> gate
Deterministic static heuristics always fire (even offline); the LLM adds
quality/concept annotations and a summary when a provider is configured.
"""

from __future__ import annotations

import re
from typing import TypedDict

from langgraph.graph import END, StateGraph

from ..data import models as m
from .base import complete_json

# Cheap, high-signal security/correctness patterns.
_HEURISTICS = [
    (
        re.compile(r"password\s*===?\s*", re.I),
        m.Annotation(
            severity="blocking", category="security",
            message="Plain-text password comparison.",
            why="Use a constant-time hash compare (bcrypt/argon2). Equality leaks "
                 "timing and implies the password is stored in clear text.",
            theory_link="th_jwt",
        ),
    ),
    (
        re.compile(r"jwt\.verify\((?![^)]*\)[^;]*catch)", re.I),
        m.Annotation(
            severity="blocking", category="error",
            message="jwt.verify not wrapped in error handling.",
            why="jwt.verify throws on an invalid/expired token; catch it and return "
                "401 instead of crashing the request.",
            theory_link="th_jwt",
        ),
    ),
    (
        re.compile(r"(api[_-]?key|secret|password)\s*[:=]\s*['\"][^'\"]{6,}", re.I),
        m.Annotation(
            severity="blocking", category="security",
            message="Hard-coded secret in source.",
            why="Load secrets from environment variables; never commit them.",
        ),
    ),
    (
        re.compile(r"(SELECT|INSERT|UPDATE|DELETE)\b.*\+\s*\w", re.I),
        m.Annotation(
            severity="blocking", category="security",
            message="Possible SQL built by string concatenation.",
            why="Use parameterised queries to prevent SQL injection.",
            theory_link="th_sql_index",
        ),
    ),
    (
        re.compile(r"\bconsole\.log\(", re.I),
        m.Annotation(
            severity="advisory", category="quality",
            message="Debug console.log left in code.",
            why="Remove or replace with structured logging before review.",
        ),
    ),
]


class _ReviewState(TypedDict, total=False):
    code: str
    project_key: str
    instructions: str
    annotations: list[m.Annotation]
    summary: str
    passes: bool


def _static_scan(state: _ReviewState) -> dict:
    code = state["code"]
    anns: list[m.Annotation] = []
    for pattern, template in _HEURISTICS:
        for match in pattern.finditer(code):
            line = code[: match.start()].count("\n") + 1
            anns.append(template.model_copy(update={"line": line}))
    return {"annotations": anns}


async def _llm_review(state: _ReviewState) -> dict:
    result = await complete_json(
        system=(
            "You are the DIYA Reviewer Agent. Review the code as a senior engineer "
            "would at a product company — not just 'does it run', but 'would this "
            "pass code review'. Return JSON: {\"annotations\":[{\"line\":int|null,"
            "\"severity\":\"blocking\"|\"advisory\",\"category\":\"error\"|\"quality\""
            "|\"concept\"|\"security\",\"message\":str,\"why\":str}], \"summary\":str}. "
            "Prefer teaching 'why' over rewriting the code."
        ),
        user=f"Task: {state.get('instructions','')}\n\nCode:\n{state['code']}",
        fallback={"annotations": [], "summary": ""},
    )
    extra: list[m.Annotation] = []
    for a in result.get("annotations", []):
        try:
            extra.append(m.Annotation(**a))
        except Exception:
            continue
    summary = result.get("summary") or ""
    return {"annotations": state["annotations"] + extra, "summary": summary}


def _gate(state: _ReviewState) -> dict:
    blocking = [a for a in state["annotations"] if a.severity == "blocking"]
    passes = len(blocking) == 0
    summary = state.get("summary") or (
        "Clean — no blocking issues found." if passes
        else f"{len(blocking)} blocking issue(s) must be fixed to pass the milestone."
    )
    return {"passes": passes, "summary": summary}


def _build() -> "StateGraph":
    g = StateGraph(_ReviewState)
    g.add_node("static_scan", _static_scan)
    g.add_node("llm_review", _llm_review)
    g.add_node("gate", _gate)
    g.set_entry_point("static_scan")
    g.add_edge("static_scan", "llm_review")
    g.add_edge("llm_review", "gate")
    g.add_edge("gate", END)
    return g.compile()


_GRAPH = _build()


async def review_code(
    learner_id: str, project_key: str, code: str, instructions: str = ""
) -> m.CodeReview:
    out = await _GRAPH.ainvoke(
        {"code": code, "project_key": project_key, "instructions": instructions,
         "annotations": []}
    )
    return m.CodeReview(
        learner_id=learner_id,
        project_key=project_key,
        annotations=out["annotations"],
        passes_milestone=out["passes"],
        summary=out["summary"],
    )
