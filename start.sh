#!/bin/bash

# ── Sinhagad AI Guide — One-click startup ─────────────────────────────────────

set -e  # Exit immediately if any command fails

echo ""
echo "🏰  Sinhagad AI Tour Guide"
echo "────────────────────────────"

# ── 1. Create virtual environment if it doesn't exist ─────────────────────────
if [ ! -d "venv" ]; then
  echo "📦  Creating virtual environment..."
  python3 -m venv venv
else
  echo "✅  Virtual environment already exists"
fi

# ── 2. Activate virtual environment ───────────────────────────────────────────
echo "⚡  Activating virtual environment..."
source venv/bin/activate

# ── 3. Install / update dependencies ──────────────────────────────────────────
echo "📥  Installing dependencies..."
pip install -q -r requirements.txt

# ── 4. Check for .env file ────────────────────────────────────────────────────
if [ ! -f ".env" ]; then
  echo ""
  echo "⚠️   No .env file found!"
  echo "    Create a .env file with your Gemini API key:"
  echo "    GEMINI_API_KEY=your_key_here"
  echo ""
  exit 1
else
  echo "🔑  .env file found"
fi

# ── 5. Start the server ────────────────────────────────────────────────────────
echo ""
echo "🚀  Starting server at http://localhost:8000"
echo "    Press Ctrl+C to stop"
echo "────────────────────────────"
echo ""

python app.py
