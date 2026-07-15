"""Provider selection with graceful fallback to the offline stub."""

from __future__ import annotations

import logging
from functools import lru_cache

from ..config import get_settings
from .provider import LLMProvider
from .stub_provider import StubProvider

log = logging.getLogger("diya.llm")


@lru_cache
def get_provider() -> LLMProvider:
    s = get_settings()

    if s.llm_provider == "openai" and s.openai_api_key:
        try:
            from .openai_provider import OpenAIProvider

            log.info("LLM provider: OpenAI (%s)", s.llm_frontier_model)
            return OpenAIProvider()
        except Exception as exc:  # missing SDK, bad key, etc.
            log.warning("OpenAI provider unavailable (%s); using stub.", exc)

    if s.llm_provider == "vertex" and s.vertex_project:
        try:
            from .vertex_provider import VertexProvider

            log.info("LLM provider: Vertex AI (%s)", s.vertex_project)
            return VertexProvider()
        except Exception as exc:
            log.warning("Vertex provider unavailable (%s); using stub.", exc)

    log.info("LLM provider: offline stub (no key configured).")
    return StubProvider()
