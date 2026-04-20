# backend/utils/metrics.py
# ============================================================================
# ELSA Performance Metrics Utility
# ============================================================================

import asyncio
from typing import Dict, Any

try:
    import torch
    from torch.cuda import memory_allocated, max_memory_allocated
    import pynvml
    HAS_GPU_UTILS = True
except ImportError:
    HAS_GPU_UTILS = False

def get_gpu_utilization() -> float:
    """
    Get current GPU utilization percentage using pynvml.
    Returns -1.0 if not available.
    """
    if not HAS_GPU_UTILS:
        return -1.0

    try:
        pynvml.nvmlInit()
        handle = pynvml.nvmlDeviceGetHandleByIndex(0)
        util = pynvml.nvmlDeviceGetUtilizationRates(handle).gpu
        pynvml.nvmlShutdown()
        return float(util)
    except Exception:
        return -1.0

def get_vram_metrics() -> Dict[str, float]:
    """
    Get current VRAM usage metrics in GB.
    """
    metrics = {
        'vram_used_gb': 0.0,
        'vram_max_gb': 0.0,
        'vram_total_gb': 0.0
    }

    if not HAS_GPU_UTILS or not torch.cuda.is_available():
        return metrics

    try:
        metrics['vram_used_gb'] = memory_allocated(0) / 1024**3
        metrics['vram_max_gb'] = max_memory_allocated(0) / 1024**3
        metrics['vram_total_gb'] = torch.cuda.get_device_properties(0).total_memory / 1024**3
    except Exception:
        pass

    return metrics
