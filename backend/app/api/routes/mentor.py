from fastapi import APIRouter, HTTPException

from ...agents import detect_stuck, mentor_chat, session_briefing
from ...data.repositories import get_learner_repo
from ...services import record_stuck_point
from ..schemas import MentorChatRequest, StuckCheckRequest

router = APIRouter()


def _load(learner_id: str):
    repo = get_learner_repo()
    profile = repo.get_profile(learner_id)
    graph = repo.get_graph(learner_id)
    if not profile or not graph:
        raise HTTPException(404, "Learner not found. Onboard first.")
    return repo, profile, graph


@router.post("/chat")
async def chat(req: MentorChatRequest) -> dict:
    _, profile, graph = _load(req.learner_id)
    reply = await mentor_chat(profile, graph, req.message)
    return {"reply": reply}


@router.get("/briefing/{learner_id}")
async def briefing(learner_id: str) -> dict:
    _, profile, graph = _load(learner_id)
    return {"briefing": await session_briefing(profile, graph)}


@router.post("/stuck-check/{learner_id}")
async def stuck_check(learner_id: str, req: StuckCheckRequest) -> dict:
    repo, _, graph = _load(learner_id)
    signal = detect_stuck(
        failed_runs=req.failed_runs,
        idle_seconds=req.idle_seconds,
        repeated_error=req.repeated_error,
    )
    if signal["stuck"]:
        record_stuck_point(graph, signal["reason"])
        repo.save_graph(graph)
    return signal
