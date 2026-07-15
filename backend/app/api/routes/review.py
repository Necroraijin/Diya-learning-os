from fastapi import APIRouter

from ...agents import review_code
from ..schemas import ReviewRequest

router = APIRouter()


@router.post("")
async def review(req: ReviewRequest) -> dict:
    result = await review_code(
        req.learner_id, req.project_key, req.code, req.instructions
    )
    return result.model_dump(mode="json")
