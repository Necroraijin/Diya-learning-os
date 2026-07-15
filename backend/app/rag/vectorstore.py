"""Vector store abstraction + in-memory cosine implementation.

Swapping to pgvector/Pinecone later means implementing this same interface —
nothing above the store changes. That swap is part of "connect the backend".
"""

from __future__ import annotations

import abc
from dataclasses import dataclass, field
from functools import lru_cache

import numpy as np

from ..config import get_settings


@dataclass
class Chunk:
    id: str
    text: str
    metadata: dict = field(default_factory=dict)


@dataclass
class ScoredChunk:
    chunk: Chunk
    score: float


class VectorStore(abc.ABC):
    @abc.abstractmethod
    def add(self, chunks: list[Chunk], vectors: list[list[float]]) -> None: ...

    @abc.abstractmethod
    def search(self, query_vec: list[float], k: int = 4) -> list[ScoredChunk]: ...

    @abc.abstractmethod
    def count(self) -> int: ...

    @abc.abstractmethod
    def clear(self) -> None: ...


class InMemoryVectorStore(VectorStore):
    def __init__(self) -> None:
        self._chunks: list[Chunk] = []
        self._matrix: np.ndarray | None = None  # (n, dim), rows L2-normalised

    def add(self, chunks: list[Chunk], vectors: list[list[float]]) -> None:
        if not chunks:
            return
        arr = np.asarray(vectors, dtype=np.float32)
        norms = np.linalg.norm(arr, axis=1, keepdims=True)
        norms[norms == 0] = 1.0
        arr = arr / norms
        self._matrix = arr if self._matrix is None else np.vstack([self._matrix, arr])
        self._chunks.extend(chunks)

    def search(self, query_vec: list[float], k: int = 4) -> list[ScoredChunk]:
        if self._matrix is None or not self._chunks:
            return []
        q = np.asarray(query_vec, dtype=np.float32)
        n = np.linalg.norm(q) or 1.0
        q = q / n
        sims = self._matrix @ q  # cosine similarity (both sides normalised)
        top = np.argsort(-sims)[:k]
        return [ScoredChunk(self._chunks[i], float(sims[i])) for i in top]

    def count(self) -> int:
        return len(self._chunks)

    def clear(self) -> None:
        self._chunks.clear()
        self._matrix = None


@lru_cache
def get_vector_store() -> VectorStore:
    s = get_settings()
    # Only the in-memory store is implemented today; pgvector/pinecone are the
    # "connect the backend" swap-in points.
    if s.vector_store != "memory":
        import logging

        logging.getLogger("diya.rag").warning(
            "VECTOR_STORE=%s not implemented yet; using in-memory store.",
            s.vector_store,
        )
    return InMemoryVectorStore()
