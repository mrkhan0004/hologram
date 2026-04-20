# backend/test_service_container.py
import asyncio
import pytest
from services.service_container import ServiceContainer
from services.stubs import (
    InferenceServiceStub,
    SpeechServiceStub,
    VisionServiceStub,
    KnowledgeServiceStub
)

@pytest.mark.asyncio
async def test_service_container_lifecycle():
    container = ServiceContainer()

    # Register stubs
    container.register_service(InferenceServiceStub("inference"))
    container.register_service(SpeechServiceStub("speech"))
    container.register_service(VisionServiceStub("vision"))
    container.register_service(KnowledgeServiceStub("knowledge"))

    # 1. Test Initialization
    statuses = await container.initialize_all()
    print(f"\nDEBUG: Service statuses: {statuses}")
    assert all(status.value == "ready" for status in statuses.values())

    # 2. Test Retrieval
    inference = container.get_service("inference")
    assert inference.name == "inference"

    # 3. Test Functionality (Streaming)
    tokens = []
    async for token in inference.stream_response("Hello"):
        tokens.append(token)
    assert len(tokens) > 0
    assert "Hello" in "".join(tokens)

    # 4. Test Shutdown
    await container.shutdown_all()

if __name__ == "__main__":
    asyncio.run(test_service_container_lifecycle())
