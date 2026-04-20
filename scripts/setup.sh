#!/bin/bash

# ELSA Project Setup Script
# This script automates the initial setup for local development.

set -e

echo "🚀 Starting ELSA Project Setup..."

# 1. Create .env if it doesn't exist
if [ ! -f .env ]; then
    echo "📄 Creating .env from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your HF_TOKEN!"
fi

# 2. Setup Backend
echo "🐍 Setting up Backend..."
cd backend
# Note: In a real scenario, we'd create a virtualenv here
# python3 -m venv venv
# source venv/bin/activate
pip install --upgrade pip
if [ -f requirements.txt ]; then
    pip install -r requirements.txt
else
    echo "⚠️  requirements.txt not found in backend/!"
fi
cd ..

# 3. Setup Frontend
echo "⚛️  Setting up Frontend..."
cd frontend
if [ -f package.json ]; then
    npm install
else
    echo "⚠️  package.json not found in frontend/!"
fi
cd ..

echo "✅ ELSA Setup Complete!"
echo "👉 To start the backend: cd backend && python app.py"
echo "👉 To start the frontend: cd frontend && npm run dev"
