# backend/app.py
# ============================================================================
# ELSA WebSocket Server - Real-time communication with frontend
# ============================================================================

import os
import json
import base64
import asyncio
import logging
from pathlib import Path
from typing import Dict, Optional

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from services import (
    ServiceContainer,
    InferenceService,
    KnowledgeService,
    SpeechService,
    VisionService,
    InferenceServiceStub,
    SpeechServiceStub,
    VisionServiceStub,
    KnowledgeServiceStub
)
from engine import engine
from utils.logger import setup_logger

# Configure Logger
logger = setup_logger('elsa_app')

# FASTAPI APP SETUP
app = FastAPI(
    title="ELSA API",
    description="WebSocket API for Evolving Life-like Synthetic Avatar",
    version="1.1.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS: Allow frontend to connect from any origin
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# PYDANTIC MODELS (Request/Response Validation)
class UserInput(BaseModel):
    """Schema for user messages from frontend."""
    type: str = Field(default="user_input", const=True)
    text: str = Field(..., min_length=1, max_length=2000)
    audio_base64: Optional[str] = None
    personality: Optional[str] = None
    hardware_pref: Optional[str] = "auto"

# GLOBAL SERVICE CONTAINER
services = ServiceContainer()

# STATIC FILE ROUTES
@app.get("/health")
async def health_check():
    """Liveness probe."""
    statuses = services.get_all_statuses()
    return {
        "status": "healthy" if all(s['status'] == 'ready' for s in statuses.values()) else "degraded",
        "services": statuses,
        "engine_initialized": engine._initialized,
        "cuda_available": engine.env['has_cuda'],
        "vram_gb": engine.get_metrics().get('vram_used_gb', 0)
    }

@app.get("/metrics")
async def get_metrics():
    """Return current performance metrics."""
    return engine.get_metrics()

@app.get("/assets/{filename}")
async def serve_asset(filename: str):
    """Serve static assets."""
    asset_path = engine.env['base_dir'] / "assets" / filename
    if asset_path.exists():
        return FileResponse(str(asset_path))
    return {"error": f"Asset not found: {filename}"}, 404

# WEBSOCKET ENDPOINT (THE CORE)
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    Main WebSocket handler for real-time avatar interaction.
    """
    await websocket.accept()
    client_id = id(websocket)
    logger.info(f"🔌 Client connected: #{client_id}")

    # Get services
    inference = services.get_service("inference")
    speech = services.get_service("speech")
    vision = services.get_service("vision")
    knowledge = services.get_service("knowledge")

    # Send connection acknowledgment
    await websocket.send_json({
        "type": "connected",
        "payload": {
            "client_id": client_id,
            "engine_ready": engine._initialized,
            "features": {
                "text_streaming": True,
                "audio_generation": speech.status == "ready",
                "video_generation": vision.status == "ready",
                "personalities": list(engine.PERSONALITIES.keys()) if hasattr(engine, 'PERSONALITIES') else []
            }
        }
    })

    try:
        while True:
            # RECEIVE USER INPUT
            raw_data = await websocket.receive_text()
            data = json.loads(raw_data)

            # Validate input schema
            try:
                user_msg = UserInput(**data)
            except Exception as e:
                await websocket.send_json({
                    "type": "error",
                    "payload": {"message": f"Invalid input: {str(e)}"}
                })
                continue

            logger.info(f"💬 Client #{client_id}: {user_msg.text[:50]}...")

            # Optional: Change personality
            if user_msg.personality:
                engine.set_personality(user_msg.personality)
                await websocket.send_json({
                    "type": "personality_changed",
                    "payload": {"name": user_msg.personality}
                })

            # STAGE 1: THINKING STATUS
            await websocket.send_json({
                "type": "status",
                "payload": {"state": "thinking", "message": "ELSA is thinking..."}
            })

            # STAGE 2: STREAM TEXT RESPONSE
            full_response = ""
            async for token in inference.stream_response(user_msg.text):
                full_response += token
                await websocket.send_json({
                    "type": "text_chunk",
                    "payload": {"token": token, "complete": False}
                })

            # Send completion marker
            await websocket.send_json({
                "type": "text_chunk",
                "payload": {"token": "", "complete": True, "full_text": full_response}
            })

            # STAGE 3: GENERATE & SEND AUDIO
            await websocket.send_json({
                "type": "status",
                "payload": {"state": "speaking", "message": "Generating voice..."}
            })

            audio_path = await speech.generate_audio(full_response)
            if audio_path and Path(audio_path).exists():
                with open(audio_path, "rb") as f:
                    audio_bytes = f.read()

                await websocket.send_json({
                    "type": "audio_ready",
                    "payload": {
                        "base64": base64.b64encode(audio_bytes).decode('utf-8'),
                        "format": "wav",
                        "duration_sec": len(audio_bytes) / 48000
                    }
                })
                logger.info("🔊 Audio sent to client")
            else:
                logger.warning("⚠️ Audio generation failed")

            # STAGE 4: GENERATE & SEND VIDEO (if enabled)
            if vision.status == "ready" and audio_path:
                await websocket.send_json({
                    "type": "status",
                    "payload": {"state": "rendering", "message": "Animating avatar..."}
                })

                video_path = await vision.generate_video(audio_path)
                if video_path and Path(video_path).exists():
                    with open(video_path, "rb") as f:
                        video_bytes = f.read()

                    if len(video_bytes) < 10 * 1024 * 1024:
                        await websocket.send_json({
                            "type": "video_ready",
                            "payload": {
                                "base64": base64.b64encode(video_bytes).decode('utf-8'),
                                "format": "mp4",
                                "sync_with_audio": True
                            }
                        })
                        logger.info("🎬 Video sent to client")
                    else:
                        await websocket.send_json({
                            "type": "video_url",
                            "payload": {"url": f"/cache/{Path(video_path).name}"}
                        })
                else:
                    logger.warning("⚠️ Video generation failed")

            # STAGE 5: SEND FINAL STATUS & METRICS
            await websocket.send_json({
                "type": "status",
                "payload": {"state": "idle", "message": "Ready for next input"}
            })

            if os.getenv("ELSA_SEND_METRICS", "false").lower() == "true":
                await websocket.send_json({
                    "type": "metrics_update",
                    "payload": engine.get_metrics()
                })

            # Cleanup temporary files
            if audio_path:
                Path(audio_path).unlink(missing_ok=True)

    except WebSocketDisconnect:
        logger.info(f"🔌 Client disconnected: #{client_id}")
    except Exception as e:
        logger.exception(f"❌ Unexpected error with client #{client_id}: {e}")
        await websocket.send_json({
            "type": "error",
            "payload": {"message": f"Server error: {str(e)}"}
        })
    finally:
        await websocket.close()

# BACKGROUND TASKS
async def periodic_cache_cleanup():
    while True:
        await asyncio.sleep(3600)
        try:
            engine.cleanup_cache(max_age_hours=24)
        except Exception as e:
            logger.error(f"Cache cleanup failed: {e}")

@app.on_event("startup")
async def startup_event():
    # 1. Register all services (Real + Stubs)
    # We attempt to register real services first.
    # If they fail to initialize, we fall back to stubs.

    # Registration sequence
    try:
        inf = InferenceService()
        await inf.initialize()
        services.register_service(inf)
    except Exception as e:
        logger.warning(f"⚠️ Real InferenceService failed, using stub. Error: {e}")
        services.register_service(InferenceServiceStub("inference"))

    try:
        sp = SpeechService()
        await sp.initialize()
        services.register_service(sp)
    except Exception as e:
        logger.warning(f"⚠️ Real SpeechService failed, using stub. Error: {e}")
        services.register_service(SpeechServiceStub("speech"))

    try:
        vis = VisionService()
        await vis.initialize()
        services.register_service(vis)
    except Exception as e:
        logger.warning(f"⚠️ Real VisionService failed, using stub. Error: {e}")
        services.register_service(VisionServiceStub("vision"))

    try:
        knw = KnowledgeService()
        await knw.initialize()
        services.register_service(knw)
    except Exception as e:
        logger.warning(f"⚠️ Real KnowledgeService failed, using stub. Error: {e}")
        services.register_service(KnowledgeServiceStub("knowledge"))

    # 2. Start background tasks
    asyncio.create_task(periodic_cache_cleanup())
    logger.info("🚀 ELSA API server started with modular services")

@app.on_event("shutdown")
async def shutdown_event():
    await services.shutdown_all()
    logger.info("👋 ELSA API server shutting down")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=False)
