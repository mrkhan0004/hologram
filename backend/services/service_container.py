# backend/services/service_container.py
import asyncio
import logging
from typing import Dict, Type, TypeVar, Optional, Any
from .base_service import BaseService, ServiceStatus

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseService)

class ServiceContainer:
    """
    Orchestrator for ELSA services.
    Handles service registration, lifecycle management, and retrieval.
    """

    def __init__(self):
        self._services: Dict[str, BaseService] = {}

    def register_service(self, service: BaseService):
        """Register a service instance."""
        if service.name in self._services:
            raise ValueError(f"Service '{service.name}' is already registered.")
        self._services[service.name] = service
        logger.info(f"📦 Registered service: {service.name}")

    def get_service(self, name: str) -> BaseService:
        """Retrieve a registered service."""
        service = self._services.get(name)
        if not service:
            raise KeyError(f"Service '{name}' not found.")
        return service

    async def initialize_all(self) -> Dict[str, ServiceStatus]:
        """Initialize all registered services in parallel."""
        logger.info("🚀 Initializing all services...")

        # Initialize in parallel to speed up startup
        tasks = [service.initialize() for service in self._services.values()]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        status_map = {}
        for service, result in zip(self._services.values(), results):
            if isinstance(result, Exception):
                logger.error(f"❌ Failed to initialize service '{service.name}': {result}")
                service._set_error(str(result))
                status_map[service.name] = service.status
            else:
                status_map[service.name] = service.status

        return status_map

    async def shutdown_all(self) -> None:
        """Shutdown all services gracefully."""
        logger.info("👋 Shutting down all services...")
        tasks = [service.shutdown() for service in self._services.values()]
        await asyncio.gather(*tasks, return_exceptions=True)

    def get_all_statuses(self) -> Dict[str, Dict[str, Any]]:
        """Returns the status information for all services."""
        return {name: s.get_status_info() for name, s in self._services.items()}
