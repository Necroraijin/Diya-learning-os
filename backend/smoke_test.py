"""End-to-end smoke test of the DIYA backend (offline stub mode).

Exercises: startup ingest -> onboarding -> playbook -> mentor -> review ->
theory RAG -> interview (start/answer/score) -> readiness. Run with:

    .venv/Scripts/python.exe smoke_test.py
"""

import asyncio

from app.agents import (
    generate_playbook, mentor_chat, review_code,
    start_interview, submit_answer, score_interview, route_request,
)
from app.data import models as m
from app.data.repositories import (
    get_learner_repo, get_playbook_repo, get_theory_repo, get_interview_repo,
)
from app.data.seed import THEORY_DOCS
from app.rag import get_vector_store, get_rag_pipeline
from app.rag.ingest import ingest_documents
from app.services import build_initial_graph, compute_readiness

OK = "✓"


async def main() -> None:
    # 0. seed + ingest (mimics startup)
    theory = get_theory_repo()
    for d in THEORY_DOCS:
        theory.add(d)
    n = await ingest_documents([d.model_dump() for d in theory.all()], get_vector_store())
    print(f"{OK} indexed {n} chunks from {len(theory.all())} theory docs")
    assert n > 0

    # 1. onboarding
    profile = m.LearnerProfile(
        name="Ravi", email="ravi@example.com", target_role="Backend Engineer",
        target_companies=["Stripe"], hours_per_week=8,
        self_assessment="knows syntax, never deployed",
    )
    get_learner_repo().save_profile(profile)
    graph = build_initial_graph(profile, {"REST API design": 2})
    get_learner_repo().save_graph(graph)
    print(f"{OK} learner graph: {len(graph.skills)} skills, {len(graph.gaps)} gaps")
    assert graph.skills

    # 2. playbook
    pb = await generate_playbook(profile, graph)
    get_playbook_repo().save(pb)
    projects = [i for i in pb.items if i.type == m.PlaybookItemType.project]
    print(f"{OK} playbook: {len(pb.items)} items ({len(projects)} projects)")
    assert projects

    # 3. mentor chat (RAG-grounded)
    reply = await mentor_chat(profile, graph, "How do I keep my JWT auth secure?")
    print(f"{OK} mentor replied ({len(reply)} chars)")
    assert reply

    # 4. code review (static heuristics must fire even offline)
    bad_code = 'if (password === user.password) { const secret = "hunter2xyz"; }'
    review = await review_code(profile.id, "auth_api", bad_code, "Validate login")
    blocking = [a for a in review.annotations if a.severity == "blocking"]
    print(f"{OK} review: {len(review.annotations)} annotations, "
          f"{len(blocking)} blocking, passes={review.passes_milestone}")
    assert blocking and not review.passes_milestone

    # 5. theory RAG
    ans = await get_rag_pipeline().answer("What is rate limiting?", role="Backend Engineer")
    print(f"{OK} RAG grounded={ans.grounded}, sources={[s.doc_id for s in ans.sources]}")
    assert ans.grounded and ans.sources

    # 6. interview
    session = await start_interview(profile.id, "technical", "Backend Engineer")
    get_interview_repo().save(session)
    session = await submit_answer(session, "I'd use a hash set for O(1) lookups.")
    session = await score_interview(session)
    get_interview_repo().save(session)
    print(f"{OK} interview scored: overall={session.rubric.overall}, "
          f"turns={len(session.transcript)}")
    assert session.rubric and session.status == "completed"

    # 7. orchestrator routing
    routed = await route_request({
        "profile": profile, "graph": graph,
        "message": "what should i build next for my roadmap?",
    })
    print(f"{OK} orchestrator routed to: {routed['handled_by']}")
    assert routed["handled_by"] in ("mentor", "curriculum", "review")

    # 8. readiness
    score = compute_readiness(profile.id, profile.target_role)
    print(f"{OK} readiness: {score.score}/100, weakest={score.weakest_area}, "
          f"breakdown={score.breakdown}")
    assert 0 <= score.score <= 100

    print("\nALL SMOKE TESTS PASSED ✅")


if __name__ == "__main__":
    asyncio.run(main())
