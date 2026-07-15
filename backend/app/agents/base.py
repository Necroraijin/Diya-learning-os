"""Shared helpers for agents: safe JSON completion + provider access."""

from __future__ import annotations

import json
import re
from typing import Any

from ..llm import Message, get_provider

_JSON_BLOCK = re.compile(r"\{.*\}|\[.*\]", re.DOTALL)


async def complete(system: str, user: str, **kw) -> str:
    return await get_provider().ask(system, user, **kw)


async def complete_json(system: str, user: str, *, fallback: Any) -> Any:
    """Ask for JSON and parse defensively.

    Returns `fallback` if the provider is offline/stub or returns non-JSON, so
    agents always produce a valid structured result.
    """
    provider = get_provider()
    raw = await provider.complete(
        [Message("system", system + " Respond with valid JSON only."),
         Message("user", user)],
        temperature=0.2,
        json_mode=True,
    )
    parsed = _try_parse(raw)
    if parsed is None:
        return fallback
    # Stub provider returns a sentinel object; treat as "no real output".
    if isinstance(parsed, dict) and parsed.get("stub") is True:
        return fallback
    return parsed


def _try_parse(raw: str) -> Any | None:
    try:
        return json.loads(raw)
    except (json.JSONDecodeError, TypeError):
        match = _JSON_BLOCK.search(raw or "")
        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                return None
    return None
