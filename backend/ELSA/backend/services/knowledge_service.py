# backend/services/knowledge_service.py
import asyncio
import logging
from typing import List, Optional, Dict, Any

from .base_service import BaseService, ServiceStatus
from engine import engine

logger = logging.getLogger(__name__)

class KnowledgeService(BaseService):
    """
    Real implementation of the KnowledgeService.
    Wraps RAG and Vector Search logic.
    """

    def __init__(self):
        super().__init__("knowledge")
        self._engine_ref = None

    async def initialize(self) -> ServiceStatus:
        logger.info("💾 Initializing KnowledgeService (RAG)...")
        try:
            self._engine_ref = engine
            # Check if RAG is initialized in engine
            if hasattr(self._engine_ref, 'rag_chain') and self._engine_ref.rag_chain:
                self._status = ServiceStatus.READY
                logger.info("✅ KnowledgeService is READY")
            else:
                logger.warning("⚠️ RAG not initialized in engine. Marking as READY (degraded).")
                self._status = ServiceStatus.READY

            return self._status
        except Exception as e:
            logger.error(f"❌ Failed to initialize KnowledgeService: {e}")
            self._set_error(str(e))
            return self._status

    async def shutdown(self) -> None:
        logger.info("💾 Shutting down KnowledgeService...")

    async def query(self, text: str) -> str:
        """Performs RAG retrieval."""
        if self._status != ServiceStatus.READY:
            return "Knowledge service unavailable."

        try:
            # This is a simplification. Real implementation would call the rag_chain.
            # For now, we use the engine's existing logic.
            result = await self._engine_ref.rag_chain.ainvoke({"question": text, "chat_history": []})
            return result.get("answer", "No relevant knowledge found.")
        except Exception as e:
            logger.error(f"❌ RAG query error: {e}")
            return f"Error querying knowledge: {str(e)}"

    async def ingest(self, texts: List[str], metadata: Optional[Dict[str, Any]] = None):
        """Ingests new knowledge into the vector store."""
        if self._status != ServiceStatus.READY:
            raise RuntimeError("KnowledgeService not ready.")

        try:
            await self._engine_ref.ingest_knowledge(texts, metadata)
            logger.info(f"📥 Ingested {len(texts)} chunks of knowledge.")
        except Exception as e:
            logger.error(f"❌ Ingestion error: {e}")
            raise
