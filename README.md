# 🎯 ELSA: Evolving Life-like Synthetic Avatar

ELSA is a cutting-edge, real-time AI avatar system designed for highly interactive and life-like synthetic personas. It leverages state-of-the-art models for Large Language Models (LLM), Text-to-Speech (TTS), and Video Generation (Lip-sync) to create a seamless, low-latency experience.

## ✨ Key Features

- **🧠 AI Brain**: Powered by Llama-3-8B-Instruct for intelligent and context-aware conversations.
- **🔊 Life-like Voice**: Uses Coqui XTTS v2 for high-fidelity, emotive speech synthesis.
- **🎬 Realistic Animation**: Integrates Hallo/Fudan-GV for high-quality lip-synced video generation.
- **💾 Long-term Memory**: Implements RAG (Retrieval-Augmented Generation) using ChromaDB for persistent knowledge.
- **⚡ Real-time Interaction**: Optimized via WebSockets for sub-second text streaming and low-latency media playback.
- **📊 Performance Monitoring**: Real-time dashboard for monitoring VRAM, GPU utilization, and latency.
- **🚀 RunPod Ready**: One-click deployment template for high-performance GPU environments.

## 🏗️ Architecture

The system follows a decoupled client-server architecture:
- **Backend**: FastAPI (Python) managing the AI engine, WebSocket communication, and model inference.
- **Frontend**: React + TypeScript + Tailwind CSS providing a modern, responsive, and high-performance UI.

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js & npm
- Docker & Docker Compose
- NVIDIA GPU (recommended for local development)
- Hugging Face Token (with Read access)

### Local Development

1. **Clone the repository**
2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your HF_TOKEN
   ```

3. **Start the Backend**
   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```

4. **Start the Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Access the App**
   Open `http://localhost:5173` in your browser.

### Cloud Deployment (RunPod)
Follow the instructions in `docs/DEPLOYMENT.md` for one-click deployment using the provided RunPod template.

## 🛠️ Tech Stack

| Component | Technology |
| :--- | :--- |
| **Language (Backend)** | Python 3.10 |
| **Language (Frontend)** | TypeScript, React |
| **API / Communication** | FastAPI, WebSockets |
| **LLM** | Meta Llama-3-8B-Instruct |
| **TTS** | Coqui XTTS v2 |
| **Video** | Hallo/Fudan-GV |
| **Database (Vector)** | ChromaDB |
| **Containerization** | Docker, Docker Compose |
| **Styling** | Tailwind CSS |

---
*Developed by the ELSA Core Team*
