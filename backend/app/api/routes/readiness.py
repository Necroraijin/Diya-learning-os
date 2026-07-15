from fastapi import APIRouter, HTTPException

from ...data.repositories import get_learner_repo
from ...services import compute_readiness

router = APIRouter()


@router.get("/{learner_id}")
async def readiness(learner_id: str) -> dict:
    profile = get_learner_repo().get_profile(learner_id)
    if not profile:
        raise HTTPException(404, "Learner not found.")
    score = compute_readiness(learner_id, profile.target_role)
    return score.model_dump(mode="json")
