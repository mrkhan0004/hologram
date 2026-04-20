# backend/services/base_service.py
from abc import ABC, abstractmethod
from enum import Enum
from typing import Any, Dict, Optional

class ServiceStatus(Enum):
    INITIALIZING = "initializing"
    READY = "ready"
    ERROR = "error"
    UNAVAILABLE = "unavailable"

class BaseService(ABC):
    """
    Abstract base class for all ELSA services.
    Ensures a consistent lifecycle and status reporting.
    """

    def __init__(self, name: str):
        self.name = name
        self._status = ServiceStatus.INITIALIZING
        self._error_message: Optional[str] = None

    @property
    def status(self) -> ServiceStatus:
        return self._status

    @property
    def error_message(self) -> Optional[str]:
        return self._error_message

    @abstractmethod
    async def initialize(self) -> ServiceStatus:
        """Initialize the service and its dependencies."""
        pass

    @abstractmethod
    async def shutdown(self) -> None:
        """Gracefully shut down the service."""
        pass

    def get_status_info(self) -> Dict[str, Any]:
        """Returns a dictionary containing the current status and error info."""
        return {
            "name": self.name,
            "status": self._status.value,
            "error": self._error_message
        }

    def _set_error(self, message: str):
        self._status = ServiceStatus.ERROR
        self._error_message = message
