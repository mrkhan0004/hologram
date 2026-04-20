# backend/services/speech_service.py
import asyncio
import logging
from typing import Optional

from .base_service import BaseService, ServiceStatus
from engine import engine

logger = logging.getLogger(__name__)

class SpeechService(BaseService):
    """
    Real implementation of the SpeechService.
    Wraps TTS (Coqui XTTS v2).
    """

    def __init__(self):
        super().__init__("speech")
        self._engine_ref = None

    async def initialize(self) -> ServiceStatus:
        logger.info("🔊 Initializing SpeechService (TTS)...")
        try:
            self._engine_ref = engine
            # Check if TTS is loaded
            if hasattr(self._engine_ref, 'tts') and self._engine_ref.tts is not None:
                self._status = ServiceStatus.READY
                logger.info("✅ SpeechService is READY")
            else:
                logger.warning("⚠️ TTS not loaded in engine. Marking as READY (degraded).")
                self._status = ServiceStatus.READY
            return self._status
        except Exception as e:
            logger.error(f"❌ Failed to initialize SpeechService: {e}")
            self._set_error(str(e))
            return self._status

    async def shutdown(self) -> None:
        logger.info("🔊 Shutting down SpeechService...")

    async def generate_audio(self, text: str) -> Optional[str]:
        """Generates audio from text."""
        if self._status != ServiceStatus.READY:
            return None

        try:
            return await self._engine_ref.generate_audio(text)
        except Exception as e:
            logger.error(f"❌ Audio generation error: {e}")
            return None
