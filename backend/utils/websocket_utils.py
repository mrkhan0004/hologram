# backend/utils/websocket_utils.py
# ============================================================================
# ELSA WebSocket Message Helpers
# ============================================================================

from typing import Any, Dict

def create_ws_message(msg_type: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    """
    Standardizes the creation of WebSocket messages for the frontend.
    """
    return {
        "type": msg_type,
        "payload": payload
    }

def create_status_message(state: str, message: str) -> Dict[str, Any]:
    """
    Helper for creating status updates (thinking, speaking, etc.).
    """
    return create_ws_message("status", {
        "state": state,
        "message": message
    })

def create_error_message(error_msg: str) -> Dict[str, Any]:
    """
    Helper for creating error messages.
    """
    return create_ws_message("error", {
        "message": error_msg
    })
