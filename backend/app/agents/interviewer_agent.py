"""Interviewer Agent — live 1:1 mock interviews (PRD §5.4).

Turn-based over HTTP: start_interview -> submit_answer (repeat) -> score_interview.
Behavioral mode is grounded in the learner's actual playbook/projects, which the
API passes in as context — uniquely possible because the platform has full state.
"""

from __future__ import annotations

from ..data import models as m
from ..llm import Message, get_provider
from .base import complete_json

_STAGES: dict[str, list[str]] = {
    "technical": ["warm-up", "core problem", "optimisation", "edge cases", "wrap-up"],
    "system_design": ["requirements", "high-level design", "deep dive", "scale", "trade-offs"],
    "behavioral": ["intro", "project deep-dive", "conflict", "impact", "wrap-up"],
}

_PERSONA = (
    "You are a {mode} interviewer for a {role} role, in the style of a top product "
    "company. Ask ONE question at a time. Probe decisions, apply gentle time "
    "pressure, and never hand over the answer. Keep questions to 1-2 sentences."
)


def _first_question(mode: str, role: str) -> str:
    defaults = {
        "technical": "Let's start simple: how would you find whether a list contains duplicates, and what's the time complexity?",
        "system_design": "Let's design a URL shortener. Start by stating the functional and non-functional requirements.",
        "behavioral": "Tell me about a project you built recently — what was your specific role and the hardest decision you made?",
    }
    return defaults.get(mode, defaults["technical"])


async def start_interview(
    learner_id: str, mode: str, role: str, company_style: str | None = None,
    context: str = "",
) -> m.InterviewSession:
    stages = _STAGES.get(mode, _STAGES["technical"])
    question = await _generate_question(mode, role, stage=stages[0],
                                         transcript=[], context=context)
    session = m.InterviewSession(
        learner_id=learner_id, mode=mode, role=role, company_style=company_style,
        stages=stages, stage_index=0,
        transcript=[m.InterviewTurn(role="interviewer", text=question)],
    )
    return session


async def submit_answer(
    session: m.InterviewSession, answer: str, context: str = ""
) -> m.InterviewSession:
    session.transcript.append(m.InterviewTurn(role="candidate", text=answer))
    # Advance a stage roughly every two candidate answers.
    answered = sum(1 for t in session.transcript if t.role == "candidate")
    session.stage_index = min(answered // 1, len(session.stages) - 1)
    stage = session.stages[session.stage_index]
    question = await _generate_question(
        session.mode, session.role, stage=stage,
        transcript=session.transcript, context=context,
    )
    session.transcript.append(m.InterviewTurn(role="interviewer", text=question))
    return session


async def score_interview(session: m.InterviewSession) -> m.InterviewSession:
    """Post-interview scored rubric (PRD §5.4.3)."""
    convo = "\n".join(f"{t.role}: {t.text}" for t in session.transcript)
    result = await complete_json(
        system=(
            "You are the DIYA Interviewer Agent scoring a mock interview. Return JSON "
            "{\"communication\":0-5,\"problem_solving\":0-5,\"technical_correctness\":"
            "0-5,\"handling_hints\":0-5,\"time_management\":0-5,\"feedback\":str}. "
            "Score honestly based only on the transcript."
        ),
        user=convo,
        fallback={
            "communication": 3.5, "problem_solving": 3.0,
            "technical_correctness": 3.0, "handling_hints": 3.0,
            "time_management": 3.5,
        },
    )
    session.rubric = m.InterviewRubric(
        communication=float(result.get("communication", 3)),
        problem_solving=float(result.get("problem_solving", 3)),
        technical_correctness=float(result.get("technical_correctness", 3)),
        handling_hints=float(result.get("handling_hints", 3)),
        time_management=float(result.get("time_management", 3)),
    )
    session.status = "completed"
    return session


async def _generate_question(
    mode: str, role: str, *, stage: str, transcript: list[m.InterviewTurn],
    context: str,
) -> str:
    if not transcript:
        base = _first_question(mode, role)
    else:
        base = None
    provider = get_provider()
    convo = "\n".join(f"{t.role}: {t.text}" for t in transcript[-6:])
    reply = await provider.complete(
        [
            Message("system", _PERSONA.format(mode=mode, role=role)),
            Message("user",
                    f"Current stage: {stage}.\n"
                    + (f"Learner context: {context}\n" if context else "")
                    + (f"Conversation so far:\n{convo}\n" if convo else "")
                    + "Ask the next single question."),
        ],
        temperature=0.7,
        max_tokens=120,
    )
    # In stub/offline mode, prefer a sensible canned question over the stub echo.
    if not transcript and (not reply or reply.startswith("[offline stub")):
        return base or _first_question(mode, role)
    if reply.startswith("[offline stub"):
        return f"({stage}) Can you go one level deeper on your last point and justify the trade-off?"
    return reply.strip()
