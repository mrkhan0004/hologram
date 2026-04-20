# backend/engine.py
# ============================================================================
# ELSA AI Engine - Core logic for LLM, TTS, Video, RAG, Memory
# Author: ELSA Core Team | License: MIT
# ============================================================================

import os
import sys
import json
import uuid
import asyncio
import logging
import subprocess
import threading
from pathlib import Path
from typing import AsyncGenerator, Optional, List, Dict, Any

# AI/ML Libraries
import torch
from torch.cuda import memory_allocated, max_memory_allocated
from transformers import (
    AutoTokenizer,
    AutoModelForCausalLM,
    pipeline,
    TextIteratorStreamer
)
from TTS.api import TTS as CoquiTTS

# RAG & Memory
from langchain.chains import ConversationalRetrievalChain
from langchain.memory import ConversationBufferMemory
from langchain.vectorstores import Chroma
from langchain.embeddings import HuggingFaceEmbeddings
from langchain.llms import HuggingFacePipeline

# Environment & Config
from dotenv import load_dotenv
from utils.logger import setup_logger
from utils.metrics import get_gpu_utilization, get_vram_metrics

# Load .env variables
load_dotenv()

# Configure Logger
logger = setup_logger('elsa_engine')

# ──────────────────────────────────────────────────────────────────────────
# RUNPOD & ENVIRONMENT DETECTION
# ──────────────────────────────────────────────────────────────────────────

def detect_environment() -> Dict[str, Any]:
    """
    Detect if running on RunPod, local GPU, or CPU.
    Returns config dict for optimal resource allocation.
    """
    config = {
        'is_runpod': os.path.exists('/workspace'),
        'has_cuda': torch.cuda.is_available(),
        'gpu_name': None,
        'gpu_count': 0,
        'total_vram_gb': 0,
        'base_dir': None,
        'cache_dir': None
    }

    if config['has_cuda']:
        config['gpu_count'] = torch.cuda.device_count()
        config['gpu_name'] = torch.cuda.get_device_name(0)
        config['total_vram_gb'] = torch.cuda.get_device_properties(0).total_memory / 1024**3

    # Set base directory: RunPod uses /workspace, local uses project root
    if config['is_runpod']:
        config['base_dir'] = Path('/workspace')
        config['cache_dir'] = config['base_dir'] / '.cache'
    else:
        config['base_dir'] = Path(__file__).parent.parent
        config['cache_dir'] = Path.home() / '.cache' / 'elsa'

    # Ensure cache directories exist
    config['cache_dir'].mkdir(parents=True, exist_ok=True)

    logger.info(f"Environment detected: {config}")
    return config

# ──────────────────────────────────────────────────────────────────────────
# PERSONALITY MODULE (Avatar Behavior Control)
# ──────────────────────────────────────────────────────────────────────────

PERSONALITIES = {
    'default': {
        'system_prompt': "You are ELSA, a helpful AI assistant. Be clear, concise, and friendly.",
        'temperature': 0.7,
        'top_p': 0.95
    },
    'friendly': {
        'system_prompt': "You are ELSA, a warm and empathetic companion. Use emojis occasionally 😊",
        'temperature': 0.8,
        'top_p': 0.9
    },
    'professional': {
        'system_prompt': "You are ELSA, a professional AI consultant. Be formal, precise, and citation-aware.",
        'temperature': 0.3,
        'top_p': 0.95
    },
    'sarcastic': {
        'system_prompt': "You are ELSA, a witty AI with dry humor. Be clever but not rude. 😏",
        'temperature': 0.9,
        'top_p': 0.85
    }
}

# ──────────────────────────────────────────────────────────────────────────
# MAIN AI ENGINE CLASS
# ──────────────────────────────────────────────────────────────────────────

class AIEngine:
    """
    Singleton AI Engine for ELSA Avatar.
    Handles: LLM inference, TTS, Video generation, RAG, Memory, Personality.
    """

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def __init__(self):
        if hasattr(self, '_initialized') and self._initialized:
            return
        self._initialized = True

        logger.info("🚀 Initializing ELSA AI Engine...")

        # 1. Environment Setup
        self.env = detect_environment()
        self._setup_environment_variables()

        # 2. Load Configuration
        self.hf_token = os.getenv('HF_TOKEN')
        if not self.hf_token:
            logger.error("❌ HF_TOKEN not found in environment. LLM/TTS may fail.")

        # 3. Initialize Components
        self._init_llm()
        self._init_rag_memory()
        self._init_tts()
        self._init_video_generator()

        # 4. Set Default Personality
        self.current_personality = 'default'
        self._apply_personality(self.current_personality)

        logger.info("✅ ELSA Engine initialized!")

    def _setup_environment_variables(self):
        """Configure cache paths and environment for model persistence."""
        os.environ['HF_HOME'] = str(self.env['cache_dir'] / 'huggingface')
        os.environ['TRANSFORMERS_CACHE'] = str(self.env['cache_dir'] / 'transformers')
        os.environ['TTS_CACHE'] = str(self.env['cache_dir'] / 'tts')

        for env_var in ['HF_HOME', 'TRANSFORMERS_CACHE', 'TTS_CACHE']:
            Path(os.environ[env_var]).mkdir(parents=True, exist_ok=True)

    def _init_llm(self):
        """Load and configure Llama-3-8B with 4-bit quantization."""
        if not self.hf_token:
            self.llm_model = None
            logger.warning("⚠️ LLM not loaded (missing HF_TOKEN)")
            return

        logger.info("🧠 Loading LLM: meta-llama/Meta-Llama-3-8B-Instruct...")
        model_id = "meta-llama/Meta-Llama-3-8B-Instruct"

        try:
            self.tokenizer = AutoTokenizer.from_pretrained(
                model_id,
                token=self.hf_token,
                padding_side='left'
            )
            if self.tokenizer.pad_token is None:
                self.tokenizer.pad_token = self.tokenizer.eos_token

            self.llm_model = AutoModelForCausalLM.from_pretrained(
                model_id,
                torch_dtype=torch.float16 if self.env['has_cuda'] else torch.float32,
                device_map="auto" if self.env['has_cuda'] else None,
                token=self.hf_token,
                load_in_4bit=True,
                bnb_4bit_compute_dtype=torch.float16,
                bnb_4bit_quant_type="nf4",
                bnb_4bit_use_double_quant=True,
                attn_implementation="flash_attention_2" if self.env['has_cuda'] else "eager"
            )

            self.llm_pipeline = pipeline(
                "text-generation",
                model=self.llm_model,
                tokenizer=self.tokenizer,
                max_new_tokens=256,
                temperature=0.7,
                top_p=0.95,
                do_sample=True,
                pad_token_id=self.tokenizer.eos_token_id,
                return_full_text=False,
            )

            self.llm = HuggingFacePipeline(pipeline=self.llm_pipeline)
            logger.info(f"✅ LLM loaded on {'GPU' if self.env['has_cuda'] else 'CPU'}")
        except Exception as e:
            logger.error(f"❌ Failed to load LLM: {e}")
            self.llm_model = None

    def _init_rag_memory(self):
        """Initialize ChromaDB vector store and conversation memory."""
        logger.info("💾 Initializing RAG + Memory system...")
        self.memory = ConversationBufferMemory(
            memory_key="chat_history",
            return_messages=True,
            output_key="answer"
        )
        db_path = self.env['base_dir'] / "chroma_db"
        db_path.mkdir(parents=True, exist_ok=True)

        try:
            self.embeddings = HuggingFaceEmbeddings(
                model_name="sentence-transformers/all-MiniLM-L6-v2",
                model_kwargs={'device': 'cuda' if self.env['has_cuda'] else 'cpu'}
            )
            self.vectorstore = Chroma(
                persist_directory=str(db_path),
                embedding_function=self.embeddings,
                collection_name="elsa_knowledge"
            )
            self.rag_chain = ConversationalRetrievalChain.from_llm(
                llm=self.llm if hasattr(self, 'llm') else None,
                retriever=self.vectorstore.as_retriever(
                    search_type="similarity_score_threshold",
                    search_kwargs={"k": 3, "score_threshold": 0.7}
                ),
                memory=self.memory,
                return_source_documents=True,
                verbose=False
            )
            logger.info("✅ RAG + Memory initialized")
        except Exception as e:
            logger.error(f"❌ Failed to initialize RAG: {e}")
            self.vectorstore = None

    def _init_tts(self):
        """Load Coqui XTTS v2 for voice cloning."""
        logger.info("🔊 Loading TTS: Coqui XTTS v2...")
        try:
            self.tts = CoquiTTS(
                model_name="tts_models/multilingual/multi-dataset/xtts_v2",
                gpu=True if self.env['has_cuda'] else False
            )
            if self.env['has_cuda']:
                self.tts = self.tts.to('cuda')
            self.voice_ref = self.env['base_dir'] / "assets" / "voice.wav"
            self.face_ref = self.env['base_dir'] / "assets" / "avatar.jpg"
            logger.info("✅ TTS loaded successfully")
        except Exception as e:
            logger.error(f"❌ Failed to load TTS: {e}")
            self.tts = None

    def _init_video_generator(self):
        """Configure Hallo video generation (optional)."""
        logger.info("🎬 Configuring video generation...")
        self.hallo_dir = self.env['base_dir'] / "hallo"
        self.hallo_config = self.hallo_dir / "configs" / "inference" / "default.yaml"
        self.video_enabled = self.hallo_dir.exists() and self.hallo_config.exists()

    def _apply_personality(self, persona_name: str):
        """Apply personality settings to LLM generation parameters."""
        if persona_name not in PERSONALITIES:
            persona_name = 'default'
        config = PERSONALITIES[persona_name]
        self.current_personality = persona_name
        if hasattr(self, 'llm_pipeline'):
            self.llm_pipeline.temperature = config['temperature']
            self.llm_pipeline.top_p = config['top_p']
        self.system_prompt = config['system_prompt']
        logger.info(f"🎭 Personality set to: {persona_name}")

    def set_personality(self, persona_name: str):
        self._apply_personality(persona_name)

    def ingest_knowledge(self, text_chunks: List[str], metadata: Optional[Dict] = None):
        if not self.vectorstore: return
        ids = [f"chunk_{uuid.uuid4().hex[:8]}" for _ in text_chunks]
        metadatas = [metadata or {} for _ in text_chunks]
        self.vectorstore.add_texts(texts=text_chunks, ids=ids, metadatas=metadatas)
        if hasattr(self.vectorstore, 'persist'): self.vectorstore.persist()

    async def stream_response_text(self, user_input: str) -> AsyncGenerator[str, None]:
        if not hasattr(self, 'llm_model') or self.llm_model is None:
            yield "[Error: LLM not initialized.]"
            return
        try:
            full_prompt = f"{self.system_prompt}\n\nUser: {user_input}\nELSA:"
            streamer = TextIteratorStreamer(self.tokenizer, skip_prompt=True, skip_special_tokens=True, timeout=30)
            def generate():
                inputs = self.tokenizer(full_prompt, return_tensors="pt", padding=True).to(self.llm_model.device)
                self.llm_model.generate(**inputs, streamer=streamer, max_new_tokens=256,
                                     temperature=self.llm_pipeline.temperature, top_p=self.llm_pipeline.top_p,
                                     do_sample=True, pad_token_id=self.tokenizer.eos_token_id)
            thread = threading.Thread(target=generate)
            thread.start()
            for token in streamer: yield token
            thread.join(timeout=60)
        except Exception as e:
            logger.error(f"❌ LLM streaming error: {e}")
            yield f"[Error: {str(e)}]"

    async def generate_audio(self, text: str) -> Optional[str]:
        if self.tts is None: return await self._generate_mock_audio(text)
        output_path = self.env['cache_dir'] / f"audio_{uuid.uuid4().hex[:8]}.wav"
        try:
            loop = asyncio.get_event_loop()
            await loop.run_in_executor(None, lambda: self.tts.tts_to_file(
                text=text.strip(), speaker_wav=str(self.voice_ref) if self.voice_ref.exists() else None,
                language="en", file_path=str(output_path)
            ))
            if output_path.exists() and output_path.stat().st_size > 1024: return str(output_path)
            return None
        except Exception as e:
            logger.error(f"❌ TTS generation failed: {e}")
            return await self._generate_mock_audio(text)

    async def generate_video(self, audio_path: str) -> Optional[str]:
        if not self.video_enabled: return await self._generate_mock_video(audio_path)
        output_path = self.env['cache_dir'] / f"video_{uuid.uuid4().hex[:8]}.mp4"
        cmd = [sys.executable, str(self.hallo_dir / "infer.py"), "--config", str(self.hallo_config),
               "--image", str(self.face_ref), "--audio", audio_path, "--output", str(output_path),
               "--device", "cuda" if self.env['has_cuda'] else "cpu", "--still_mode"]
        try:
            loop = asyncio.get_event_loop()
            await loop.run_in_executor(None, lambda: subprocess.run(cmd, check=True, capture_output=True, timeout=300))
            if output_path.exists() and output_path.stat().st_size > 1024: return str(output_path)
            return None
        except Exception as e:
            logger.error(f"❌ Video generation failed: {e}")
            return await self._generate_mock_video(audio_path)

    async def _generate_mock_audio(self, text: str) -> str:
        output_path = self.env['cache_dir'] / f"mock_audio_{uuid.uuid4().hex[:8]}.wav"
        try:
            import numpy as np
            from scipy.io import wavfile
            sample_rate = 24000
            silence = np.zeros(int(sample_rate * 1), dtype=np.float32)
            wavfile.write(str(output_path), sample_rate, silence)
            return str(output_path)
        except:
            output_path.touch()
            return str(output_path)

    async def _generate_mock_video(self, audio_path: str) -> str:
        output_path = self.env['cache_dir'] / f"mock_video_{uuid.uuid4().hex[:8]}.mp4"
        try:
            import cv2
            import numpy as np
            height, width, fps = 480, 640, 30
            fourcc = cv2.VideoWriter_fourcc(*'mp4v')
            out = cv2.VideoWriter(str(output_path), fourcc, fps, (width, height))
            for _ in range(fps * 2):
                frame = np.zeros((height, width, 3), dtype=np.uint8)
                cv2.circle(frame, (width//2, height//2), 50, (30, 30, 80), -1)
                out.write(frame)
            out.release()
            return str(output_path)
        except:
            output_path.touch()
            return str(output_path)

    def get_metrics(self) -> Dict[str, Any]:
        metrics = {'timestamp': asyncio.get_event_loop().time(), 'personality': self.current_personality, 'video_enabled': self.video_enabled}
        if self.env['has_cuda']:
            metrics.update({'vram_used_gb': get_vram_metrics()['vram_used_gb'], 'vram_max_gb': get_vram_metrics()['vram_max_gb'],
                            'vram_total_gb': self.env['total_vram_gb'], 'gpu_util_percent': get_gpu_utilization()})
        return metrics

    def cleanup_cache(self, max_age_hours: int = 24):
        import time
        cache_dir = self.env['cache_dir']
        cutoff = time.time() - (max_age_hours * 3600)
        for ext in ['*.wav', '*.mp4']:
            for file in cache_dir.glob(ext):
                if file.stat().st_mtime < cutoff:
                    try: file.unlink()
                    except: pass

engine = AIEngine()
