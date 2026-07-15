"""Model-agnostic LLM provider interface.

The PRD makes provider-abstraction a hard requirement so voice/LLM providers
can be swapped. Every agent and the RAG pipeline talk to this interface only —
never to a concrete SDK.
"""

from __future__ import annotations

import abc
from dataclasses import dataclass
from typing import Literal


@dataclass
class Message:
    role: Literal["system", "user", "assistant"]
    content: str

    def as_dict(self) -> dict[str, str]:
        return {"role": self.role, "content": self.content}


class LLMProvider(abc.ABC):
    """A text-completion + embedding provider."""

    name: str = "base"

    @abc.abstractmethod
    async def complete(
        self,
        messages: list[Message],
        *,
        model: str | None = None,
        temperature: float = 0.7,
        max_tokens: int | None = None,
        json_mode: bool = False,
    ) -> str:
        """Return the assistant's text for a chat-style completion."""

    @abc.abstractmethod
    async def embed(self, texts: list[str]) -> list[list[float]]:
        """Return one embedding vector per input text."""

    # Convenience helpers -------------------------------------------------
    async def ask(self, system: str, user: str, **kw) -> str:
        return await self.complete(
            [Message("system", system), Message("user", user)], **kw
        )
