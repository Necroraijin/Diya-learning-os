"""Deterministic offline provider.

Used whenever no real LLM is configured, so the ENTIRE app — agents, RAG,
scoring — runs end-to-end with no API keys. Responses are templated and
embeddings are a stable hashed bag-of-words projection (good enough for the
in-memory cosine retriever to behave sensibly in demos and tests).
"""

from __future__ import annotations

import hashlib
import math
import re

from ..config import get_settings
from .provider import LLMProvider, Message

_WORD = re.compile(r"[a-z0-9]+")


class StubProvider(LLMProvider):
    name = "stub"

    def __init__(self, dim: int | None = None) -> None:
        self.dim = dim or get_settings().embedding_dim

    async def complete(
        self,
        messages: list[Message],
        *,
        model: str | None = None,
        temperature: float = 0.7,
        max_tokens: int | None = None,
        json_mode: bool = False,
    ) -> str:
        last_user = next(
            (m.content for m in reversed(messages) if m.role == "user"), ""
        )
        system = next((m.content for m in messages if m.role == "system"), "")
        if json_mode:
            # Return minimal valid JSON so downstream json.loads() succeeds.
            return '{"stub": true, "note": "offline mode — configure LLM_PROVIDER for real output"}'
        role_hint = system.split(".")[0][:80] if system else "DIYA AI"
        return (
            f"[offline stub · {role_hint}] "
            f"I received: “{last_user[:180].strip()}”. "
            "Configure OPENAI_API_KEY (or Vertex) and set LLM_PROVIDER to get a real, "
            "reasoned response from GPT here."
        )

    async def embed(self, texts: list[str]) -> list[list[float]]:
        return [self._embed_one(t) for t in texts]

    def _embed_one(self, text: str) -> list[float]:
        vec = [0.0] * self.dim
        for tok in _WORD.findall(text.lower()):
            h = int(hashlib.md5(tok.encode()).hexdigest(), 16)
            vec[h % self.dim] += 1.0
        norm = math.sqrt(sum(v * v for v in vec)) or 1.0
        return [v / norm for v in vec]
