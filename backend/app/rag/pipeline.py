"""End-to-end RAG: retrieve → build grounded prompt → answer with citations."""

from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache

from ..llm import Message, get_provider
from .retriever import Retriever

_SYSTEM = (
    "You are the DIYA Theory Companion, a just-in-time technical tutor. "
    "Answer the learner using ONLY the provided context passages. "
    "Be concise and concrete. Where relevant, add a short 'How this shows up in "
    "interviews' note. If the context is insufficient, say so plainly. "
    "Adapt depth to the learner's level ({level})."
)


@dataclass
class Source:
    doc_id: str
    title: str
    score: float


@dataclass
class RagAnswer:
    answer: str
    sources: list[Source]
    grounded: bool


class RagPipeline:
    def __init__(self, retriever: Retriever | None = None) -> None:
        self.retriever = retriever or Retriever()

    async def answer(
        self,
        question: str,
        *,
        level: str = "intermediate",
        role: str | None = None,
        k: int = 4,
    ) -> RagAnswer:
        hits = await self.retriever.retrieve(question, k=k, role=role)
        if not hits:
            return RagAnswer(
                answer="I don't have indexed theory covering that yet.",
                sources=[],
                grounded=False,
            )

        context_blocks = []
        sources: list[Source] = []
        seen: set[str] = set()
        for h in hits:
            meta = h.chunk.metadata
            title = meta.get("title", meta.get("id", "source"))
            context_blocks.append(f"[{title}]\n{h.chunk.text}")
            doc_id = str(meta.get("id", h.chunk.id.split("::")[0]))
            if doc_id not in seen:
                seen.add(doc_id)
                sources.append(Source(doc_id=doc_id, title=title, score=h.score))

        context = "\n\n---\n\n".join(context_blocks)
        provider = get_provider()
        answer = await provider.complete(
            [
                Message("system", _SYSTEM.format(level=level)),
                Message(
                    "user",
                    f"Context passages:\n\n{context}\n\n"
                    f"Learner question: {question}",
                ),
            ],
            temperature=0.3,
        )
        return RagAnswer(answer=answer, sources=sources, grounded=True)


@lru_cache
def get_rag_pipeline() -> RagPipeline:
    return RagPipeline()
