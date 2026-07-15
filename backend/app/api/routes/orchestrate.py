"""Single assistant entrypoint — the orchestrator routes to a specialist agent."""

from fastapi import APIRouter, HTTPException

from ...agents import route_request
from ...data.repositories import get_learner_repo
from ..schemas import AssistantRequest

router = APIRouter()


@router.post("")
async def assistant(req: AssistantRequest) -> dict:
    repo = get_learner_repo()
    profile = repo.get_profile(req.learner_id)
    graph = repo.get_graph(req.learner_id)
    if not profile or not graph:
        raise HTTPException(404, "Learner not found. Onboard first.")

    state = {
        "profile": profile,
        "graph": graph,
        "message": req.message,
        "code": req.code or "",
        "project_key": req.project_key or "adhoc",
    }
    if req.intent:
        state["intent"] = req.intent
    return await route_request(state)
