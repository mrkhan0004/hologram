# backend/Dockerfile
# ============================================================================
# ELSA Backend Docker Image
# Base: PyTorch with CUDA 12.1 (RunPod compatible)
# ============================================================================

# ── Stage 1: Base Image with CUDA ───────────────────────────────────────
FROM runpod/pytorch:2.1.0-py3.10-cuda12.1.1-devel-ubuntu22.04 as base

# Set environment variables
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DEBIAN_FRONTEND=noninteractive

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    git \
    curl \
    build-essential \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# ── Stage 2: Install Python Dependencies ────────────────────────────────
FROM base as dependencies

# Copy requirements first (for better Docker layer caching)
COPY requirements.txt .

# Install Python packages
RUN pip install --upgrade pip && \
    pip install -r requirements.txt

# ── Stage 3: Application Code ───────────────────────────────────────────
FROM dependencies as app

# Copy application code
COPY . .

# Create non-root user for security (optional but recommended)
RUN useradd -m -u 1000 elsa && \
    chown -R elsa:elsa /app
USER elsa

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries 3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Default command
CMD ["python", "app.py"]
