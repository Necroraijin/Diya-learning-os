"""Semantic retrieval over the vector store, with optional metadata filtering."""

from __future__ import annotations

from ..llm import get_provider
from .vectorstore import ScoredChunk, VectorStore, get_vector_store


class Retriever:
    def __init__(self, store: VectorStore | None = None) -> None:
        self.store = store or get_vector_store()

    async def retrieve(
        self,
        query: str,
        *,
        k: int = 4,
        role: str | None = None,
        min_score: float = 0.0,
    ) -> list[ScoredChunk]:
        provider = get_provider()
        [qvec] = await provider.embed([query])
        # Over-fetch when filtering so we still return k after the filter.
        raw = self.store.search(qvec, k=k * 3 if role else k)
        results = [r for r in raw if r.score >= min_score]
        if role:
            results = [
                r
                for r in results
                if role.lower() in str(r.chunk.metadata.get("roles", "")).lower()
                or not r.chunk.metadata.get("roles")
            ]
        return results[:k]
