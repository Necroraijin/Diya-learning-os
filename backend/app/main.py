"""FastAPI application entrypoint.

On startup we seed the curated theory library into the repository and ingest it
into the RAG vector store, so the whole system is queryable immediately — no DB
required. Replacing the in-memory stores + adding LLM keys is the final step.
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import api_router
from .config import get_settings
from .data.repositories import get_theory_repo
from .data.seed import THEORY_DOCS
from .rag import get_vector_store
from .rag.ingest import ingest_documents

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("diya")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 1. Seed the curated theory library.
    theory_repo = get_theory_repo()
    for doc in THEORY_DOCS:
        theory_repo.add(doc)

    # 2. Ingest it into the RAG index.
    store = get_vector_store()
    docs = [d.model_dump() for d in theory_repo.all()]
    chunks = await ingest_documents(docs, store)
    log.info("Startup: seeded %d theory docs, indexed %d chunks.",
             len(docs), chunks)
    yield
    # (No teardown needed for in-memory stores.)


def create_app() -> FastAPI:
    s = get_settings()
    app = FastAPI(title=s.app_name, version="0.1.0", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[s.frontend_origin, "http://localhost:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(api_router)

    @app.get("/")
    async def root() -> dict:
        return {
            "name": s.app_name,
            "docs": "/docs",
            "health": "/health",
            "llm_provider": get_settings().llm_provider,
        }

    return app


app = create_app()
