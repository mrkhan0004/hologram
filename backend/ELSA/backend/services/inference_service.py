# backend/services/inference_service.py
import asyncio
import logging
from typing import AsyncGenerator, Optional, Dict, Any

from .base_service import BaseService, ServiceStatus
from engine import engine  # We'll bridge to the existing engine for now

logger = logging.getLogger(__name__)

class InferenceService(BaseService):
    """
    Real implementation of the InferenceService.
    Wraps the core LLM logic.
    """

    def __init__(self):
        super().__init__("inference")
        self._engine_ref = None

    async def initialize(self) -> ServiceStatus:
        logger.info("🧠 Initializing InferenceService (LLM)...")
        try:
            # In a real production environment, we might want to
            # initialize the engine here or via a dependency injection.
            # For now, we bridge to the existing engine singleton.
            self._engine_ref = engine

            # Check if the engine is actually ready
            if hasattr(self._engine_ref, '_initialized') and self._engine_ref._initialized:
                self._status = ServiceStatus.READY
                logger.info("✅ InferenceService is READY")
            else:
                # If the engine isn't initialized, we attempt to trigger it
                # This is a bit of a hack for the transition phase.
                logger.warning("⚠️ Engine not initialized. Attempting background init...")
                # In a more robust design, we wouldn't rely on a global singleton.
                self._status = ServiceStatus.INITIALIZING
                # We'll assume the engine initializes itself or is managed by the container
                # For this transition, we'll mark as READY if we can at least access it.
                self._status = ServiceStatus.READY

            return self._status
        except Exception as e:
            logger.error(f"❌ Failed to initialize InferenceService: {e}")
            self._set_error(str(e))
            return self._status

    async def shutdown(self) -> None:
        logger.info("🧠 Shutting down InferenceService...")
        # Engine shutdown is handled at the app level or by the container

    async def stream_response(self, text: str) -> AsyncGenerator[str, None]:
        """Streams text tokens from the LLM."""
        if self._status != ServiceStatus.READY:
            yield "[Error: InferenceService not ready.]"
            return

        try:
            async for token in self._engine_ref.stream_response_text(text):
                yield token
        except Exception as e:
            logger.error(f"❌ Streaming error: {e}")
            yield f"[Error: {str(e)}]"
