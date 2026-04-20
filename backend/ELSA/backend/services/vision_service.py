# backend/services/vision_service.py
import asyncio
import logging
from typing import Optional

from .base_service import BaseService, ServiceStatus
from engine import engine

logger = logging.getLogger(__name__)

class VisionService(BaseService):
    """
    Real implementation of the VisionService.
    Wraps Hallo video generation.
    """

    def __init__(self):
        super().__init__("vision")
        self._engine_ref = None

    async def initialize(self) -> ServiceStatus:
        logger.info("🎬 Initializing VisionService (Video)...")
        try:
            self._engine_ref = engine
            # Check if video generation is enabled
            if getattr(self._engine_ref, 'video_enabled', False):
                self._status = ServiceStatus.READY
                logger.info("✅ VisionService is READY")
            else:
                logger.warning("⚠️ Video generation not enabled in engine. Marking as READY (degraded).")
                self._status = ServiceStatus.READY
            return self._status
        except Exception as e:
            logger.error(f"❌ Failed to initialize VisionService: {e}")
            self._set_error(str(e))
            return self._status

    async def shutdown(self) -> None:
        logger.info("🎬 Shutting down VisionService...")

    async def generate_video(self, audio_path: str) -> Optional[str]:
        """Generates video from audio."""
        if self._status != ServiceStatus.READY:
            return None

        try:
            return await self._engine_ref.generate_video(audio_path)
        except Exception as e:
            logger.error(f"❌ Video generation error: {e}")
            return None
