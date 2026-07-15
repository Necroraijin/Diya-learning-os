from fastapi import APIRouter

from .routes import (
    health,
    onboarding,
    playbook,
    mentor,
    review,
    interview,
    theory,
    orchestrate,
    readiness,
)

api_router = APIRouter()
api_router.include_router(health.router, tags=["health"])
api_router.include_router(onboarding.router, prefix="/onboarding", tags=["onboarding"])
api_router.include_router(playbook.router, prefix="/playbook", tags=["playbook"])
api_router.include_router(mentor.router, prefix="/mentor", tags=["mentor"])
api_router.include_router(review.router, prefix="/review", tags=["review"])
api_router.include_router(interview.router, prefix="/interview", tags=["interview"])
api_router.include_router(theory.router, prefix="/theory", tags=["theory"])
api_router.include_router(orchestrate.router, prefix="/assistant", tags=["assistant"])
api_router.include_router(readiness.router, prefix="/readiness", tags=["readiness"])

__all__ = ["api_router"]
