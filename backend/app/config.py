"""Central configuration.

Everything is driven by environment variables (see `.env.example`). Sensible
defaults let the whole app boot with zero configuration in offline stub mode.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    # -- LLM provider --
    llm_provider: Literal["openai", "vertex", "stub"] = "stub"
    openai_api_key: str | None = None
    llm_fast_model: str = "gpt-4o-mini"
    llm_frontier_model: str = "gpt-4o"
    embedding_model: str = "text-embedding-3-small"

    # -- Vertex AI --
    vertex_project: str | None = None
    vertex_location: str = "us-central1"

    # -- RAG --
    vector_store: Literal["memory", "pgvector", "pinecone"] = "memory"
    embedding_dim: int = 256  # used by the offline stub embedder

    # -- Datastores (connected last) --
    database_url: str | None = None
    neo4j_uri: str | None = None
    neo4j_user: str | None = None
    neo4j_password: str | None = None

    # -- API --
    frontend_origin: str = "http://localhost:3000"
    app_name: str = "DIYA Education API"

    @property
    def llm_configured(self) -> bool:
        """True only when the selected provider has what it needs to run for real."""
        if self.llm_provider == "openai":
            return bool(self.openai_api_key)
        if self.llm_provider == "vertex":
            return bool(self.vertex_project)
        return False


@lru_cache
def get_settings() -> Settings:
    return Settings()
