# backend/services/stubs.py
import asyncio
import logging
from typing import AsyncGenerator, Optional, Dict, Any
from .base_service import BaseService, ServiceStatus

logger = logging.getLogger(__name__)

class InferenceServiceStub(BaseService):
    async def initialize(self) -> ServiceStatus:
        logger.info("🧠 [Stub] Initializing InferenceService (LLM)...")
        await asyncio.sleep(0.5)  # Simulate loading
        self._status = ServiceStatus.READY
        return self._status

    async def shutdown(self) -> None:
        logger.info("🧠 [Stub] Shutting down InferenceService...")

    async def stream_response(self, text: str) -> AsyncGenerator[str, None]:
        """Simulate streaming text tokens."""
        words = f"This is a simulated response to: {text}".split()
        for word in words:
            yield word + " "
            await asyncio.sleep(0.1)

class SpeechServiceStub(BaseService):
    async def initialize(self) -> ServiceStatus:
        logger.info("🔊 [Stub] Initializing SpeechService (TTS)...")
        await asyncio.sleep(0.3)
        self._status = ServiceStatus.READY
        return self._status

    async def shutdown(self) -> None:
        logger.info("🔊 [Stub] Shutting down SpeechService...")

    async def generate_audio(self, text: str) -> Optional[str]:
        """Simulate audio generation by returning a dummy path."""
        logger.info(f"🔊 [Stub] Generating mock audio for: {text[:20]}...")
        return "/tmp/mock_audio.wav"

class VisionServiceStub(BaseService):
    async def initialize(self) -> ServiceStatus:
        logger.info("🎬 [Stub] Initializing VisionService (Video)...")
        await asyncio.sleep(0.2)
        self._status = ServiceStatus.READY
        return self._status

    async def shutdown(self) -> None:
        logger.info("🎬 [Stub] Shutting down VisionService...")

    async def generate_video(self, audio_path: str) -> Optional[str]:
        """Simulate video generation."""
        logger.info(f"🎬 [Stub] Generating mock video for: {audio_path}...")
        return "/tmp/mock_video.mp4"

class KnowledgeServiceStub(BaseService):
    async def initialize(self) -> ServiceStatus:
        logger.info("💾 [Stub] Initializing KnowledgeService (RAG)...")
        await asyncio.sleep(0.4)
        self._status = ServiceStatus.READY
        return self._status

    async def shutdown(self) -> None:
        logger.info("💾 [Stub] Shutting down KnowledgeService...")

    async def query(self, text: str) -> str:
        """Simulate RAG retrieval."""
        return f"Retrieved knowledge about: {text}"
