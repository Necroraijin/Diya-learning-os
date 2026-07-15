"""GPT via the OpenAI API."""

from __future__ import annotations

from ..config import get_settings
from .provider import LLMProvider, Message


class OpenAIProvider(LLMProvider):
    name = "openai"

    def __init__(self) -> None:
        from openai import AsyncOpenAI  # imported lazily so the dep is optional

        s = get_settings()
        self._client = AsyncOpenAI(api_key=s.openai_api_key)
        self._fast = s.llm_fast_model
        self._frontier = s.llm_frontier_model
        self._embed_model = s.embedding_model

    async def complete(
        self,
        messages: list[Message],
        *,
        model: str | None = None,
        temperature: float = 0.7,
        max_tokens: int | None = None,
        json_mode: bool = False,
    ) -> str:
        kwargs: dict = {
            "model": model or self._frontier,
            "messages": [m.as_dict() for m in messages],
            "temperature": temperature,
        }
        if max_tokens:
            kwargs["max_tokens"] = max_tokens
        if json_mode:
            kwargs["response_format"] = {"type": "json_object"}
        resp = await self._client.chat.completions.create(**kwargs)
        return resp.choices[0].message.content or ""

    async def embed(self, texts: list[str]) -> list[list[float]]:
        resp = await self._client.embeddings.create(
            model=self._embed_model, input=texts
        )
        return [d.embedding for d in resp.data]
