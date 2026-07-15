from fastapi import APIRouter

from ...data.repositories import get_theory_repo
from ...rag import get_rag_pipeline
from ...rag.retriever import Retriever
from ..schemas import TheoryAskRequest

router = APIRouter()


@router.get("")
async def list_theory() -> dict:
    docs = get_theory_repo().all()
    return {
        "count": len(docs),
        "docs": [
            {
                "id": d.id, "title": d.title, "roles": d.roles,
                "skills": d.skills, "interview_frequency": d.interview_frequency,
            }
            for d in docs
        ],
    }


@router.get("/search")
async def search(q: str, k: int = 4) -> dict:
    hits = await Retriever().retrieve(q, k=k)
    return {
        "results": [
            {
                "title": h.chunk.metadata.get("title"),
                "doc_id": h.chunk.metadata.get("id"),
                "score": round(h.score, 3),
                "excerpt": h.chunk.text[:240],
            }
            for h in hits
        ]
    }


@router.post("/ask")
async def ask(req: TheoryAskRequest) -> dict:
    """RAG: just-in-time, grounded theory answer with citations (PRD §5.3)."""
    ans = await get_rag_pipeline().answer(
        req.question, level=req.level, role=req.role
    )
    return {
        "answer": ans.answer,
        "grounded": ans.grounded,
        "sources": [
            {"doc_id": s.doc_id, "title": s.title, "score": round(s.score, 3)}
            for s in ans.sources
        ],
    }
