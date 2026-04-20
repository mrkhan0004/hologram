# backend/utils/logger.py
# ============================================================================
# ELSA Structured Logging Utility
# ============================================================================

import logging
import sys
from pathlib import Path

def setup_logger(name: str, log_file: str = 'elsa_engine.log', level: int = logging.INFO):
    """
    Configures a logger with both stream and file handlers.
    """
    logger = logging.getLogger(name)
    logger.setLevel(level)

    # Avoid adding multiple handlers if logger is already configured
    if not logger.handlers:
        formatter = logging.Formatter(
            '%(asctime)s | %(levelname)-8s | %(name)s | %(message)s'
        )

        # Stream handler (stdout)
        stream_handler = logging.StreamHandler(sys.stdout)
        stream_handler.setFormatter(formatter)
        logger.addHandler(stream_handler)

        # File handler
        try:
            # Ensure the log file is placed in a safe directory
            log_path = Path(log_file).resolve()
            log_path.parent.mkdir(parents=True, exist_ok=True)

            file_handler = logging.FileHandler(log_path, mode='a')
            file_handler.setFormatter(formatter)
            logger.addHandler(file_handler)
        except Exception as e:
            print(f"⚠️  Warning: Could not setup file handler: {e}. Logging to stdout only.")

    return logger

# Default logger for easy import
logger = setup_logger('elsa_logger')
