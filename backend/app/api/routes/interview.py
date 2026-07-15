from fastapi import APIRouter, HTTPException

from ...agents import score_interview, start_interview, submit_answer
from ...data.repositories import get_interview_repo, get_playbook_repo
from ..schemas import InterviewAnswerRequest, InterviewStartRequest

router = APIRouter()


def _behavioral_context(learner_id: str) -> str:
    """Ground behavioral rounds in the learner's actual projects (PRD §5.4.1)."""
    pb = get_playbook_repo().get_for_learner(learner_id)
    if not pb:
        return ""
    projects = [i.title for i in pb.items if i.type.value == "project"]
    return f"Learner's projects on the platform: {', '.join(projects)}." if projects else ""


@router.post("/start")
async def start(req: InterviewStartRequest) -> dict:
    ctx = _behavioral_context(req.learner_id) if req.mode == "behavioral" else ""
    session = await start_interview(
        req.learner_id, req.mode, req.role, req.company_style, context=ctx
    )
    get_interview_repo().save(session)
    return session.model_dump(mode="json")


@router.post("/{session_id}/answer")
async def answer(session_id: str, req: InterviewAnswerRequest) -> dict:
    repo = get_interview_repo()
    session = repo.get(session_id)
    if not session:
        raise HTTPException(404, "Interview session not found.")
    ctx = _behavioral_context(session.learner_id) if session.mode == "behavioral" else ""
    session = await submit_answer(session, req.answer, context=ctx)
    repo.save(session)
    return session.model_dump(mode="json")


@router.post("/{session_id}/score")
async def score(session_id: str) -> dict:
    repo = get_interview_repo()
    session = repo.get(session_id)
    if not session:
        raise HTTPException(404, "Interview session not found.")
    session = await score_interview(session)
    repo.save(session)
    payload = session.model_dump(mode="json")
    payload["overall"] = session.rubric.overall if session.rubric else None
    return payload


@router.get("/{session_id}")
async def get_session(session_id: str) -> dict:
    session = get_interview_repo().get(session_id)
    if not session:
        raise HTTPException(404, "Interview session not found.")
    return session.model_dump(mode="json")
