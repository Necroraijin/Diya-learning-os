from fastapi import APIRouter, HTTPException

from ...agents import generate_playbook
from ...data.repositories import get_learner_repo, get_playbook_repo

router = APIRouter()


@router.get("/{learner_id}")
async def get_playbook(learner_id: str) -> dict:
    pb = get_playbook_repo().get_for_learner(learner_id)
    if not pb:
        raise HTTPException(404, "No playbook for this learner.")
    return pb.model_dump(mode="json")


@router.post("/{learner_id}/regenerate")
async def regenerate(learner_id: str) -> dict:
    repo = get_learner_repo()
    profile = repo.get_profile(learner_id)
    graph = repo.get_graph(learner_id)
    if not profile or not graph:
        raise HTTPException(404, "Learner not found.")

    pb_repo = get_playbook_repo()
    previous = pb_repo.get_for_learner(learner_id)
    playbook = await generate_playbook(profile, graph)
    if previous:
        playbook.version = previous.version + 1
    pb_repo.save(playbook)
    return playbook.model_dump(mode="json")
