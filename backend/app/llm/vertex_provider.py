"""GPT / Gemini via Google Vertex AI.

Vertex exposes an OpenAI-compatible endpoint for several model families. We reuse
the OpenAI async client pointed at the Vertex base URL so agent code is identical
regardless of gateway. Enable by installing `google-cloud-aiplatform` and setting
VERTEX_PROJECT (+ Application Default Credentials).
"""

from __future__ import annotations

from ..config import get_settings
from .provider import LLMProvider, Message


class VertexProvider(LLMProvider):
    name = "vertex"

    def __init__(self) -> None:
        import google.auth  # type: ignore
        import google.auth.transport.requests  # type: ignore
        from openai import AsyncOpenAI

        s = get_settings()
        creds, _ = google.auth.default(
            scopes=["https://www.googleapis.com/auth/cloud-platform"]
        )
        creds.refresh(google.auth.transport.requests.Request())
        base_url = (
            f"https://{s.vertex_location}-aiplatform.googleapis.com/v1/"
            f"projects/{s.vertex_project}/locations/{s.vertex_location}/endpoints/openapi"
        )
        self._client = AsyncOpenAI(api_key=creds.token, base_url=base_url)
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
