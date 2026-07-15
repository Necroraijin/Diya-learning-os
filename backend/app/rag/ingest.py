"""Document chunking + embedding into the vector store."""

from __future__ import annotations

import re

from ..llm import get_provider
from .vectorstore import Chunk, VectorStore

_SENT = re.compile(r"(?<=[.!?])\s+")


def chunk_text(text: str, *, max_chars: int = 700, overlap: int = 120) -> list[str]:
    """Sentence-aware greedy chunker with a small overlap for context bleed."""
    text = text.strip()
    if len(text) <= max_chars:
        return [text] if text else []

    sentences = _SENT.split(text)
    chunks: list[str] = []
    cur = ""
    for sent in sentences:
        if len(cur) + len(sent) + 1 <= max_chars:
            cur = f"{cur} {sent}".strip()
        else:
            if cur:
                chunks.append(cur)
            tail = cur[-overlap:] if overlap and cur else ""
            cur = f"{tail} {sent}".strip()
    if cur:
        chunks.append(cur)
    return chunks


async def ingest_documents(docs: list[dict], store: VectorStore) -> int:
    """Chunk, embed and index a list of `{id, title, content, ...metadata}` docs.

    Returns the number of chunks indexed.
    """
    provider = get_provider()
    chunks: list[Chunk] = []
    for doc in docs:
        pieces = chunk_text(doc.get("content", ""))
        for i, piece in enumerate(pieces):
            meta = {k: v for k, v in doc.items() if k != "content"}
            meta["chunk_index"] = i
            chunks.append(
                Chunk(id=f"{doc['id']}::chunk{i}", text=piece, metadata=meta)
            )

    if not chunks:
        return 0

    # Batch embeddings to keep provider calls reasonable.
    vectors: list[list[float]] = []
    batch = 64
    for start in range(0, len(chunks), batch):
        window = chunks[start : start + batch]
        vectors.extend(await provider.embed([c.text for c in window]))

    store.add(chunks, vectors)
    return len(chunks)
