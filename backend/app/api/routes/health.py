from fastapi import APIRouter

from ...config import get_settings
from ...llm import get_provider
from ...rag import get_vector_store

router = APIRouter()


@router.get("/health")
async def health() -> dict:
    s = get_settings()
    return {
        "status": "ok",
        "app": s.app_name,
        "llm_provider": get_provider().name,
        "llm_configured": s.llm_configured,
        "vector_store": s.vector_store,
        "indexed_chunks": get_vector_store().count(),
        "database_connected": bool(s.database_url),
    }
