"""Onboarding: profile -> Learner Graph -> first Playbook (PRD §6.1-2)."""

from fastapi import APIRouter

from ...agents import generate_playbook
from ...data import models as m
from ...data.repositories import get_learner_repo, get_playbook_repo
from ...services import build_initial_graph
from ..schemas import OnboardingRequest

router = APIRouter()


@router.post("")
async def onboard(req: OnboardingRequest) -> dict:
    profile = m.LearnerProfile(
        name=req.name,
        email=req.email,
        target_role=req.target_role,
        target_companies=req.target_companies,
        timeline_weeks=req.timeline_weeks,
        hours_per_week=req.hours_per_week,
        self_assessment=req.self_assessment,
    )
    learner_repo = get_learner_repo()
    learner_repo.save_profile(profile)

    graph = build_initial_graph(profile, req.diagnostic)
    learner_repo.save_graph(graph)

    playbook = await generate_playbook(profile, graph)
    get_playbook_repo().save(playbook)

    return {
        "profile": profile.model_dump(mode="json"),
        "learner_graph": graph.model_dump(mode="json"),
        "playbook": playbook.model_dump(mode="json"),
    }
