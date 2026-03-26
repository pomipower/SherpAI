# 🏰 SherpAI — AI Voice Travel Guide

An AI-powered travel guide for Sinhagad Fort that listens to your voice, responds in Marathi, and updates a live map based on your intent.

**Built at a hackathon in ~4 hours.**

---

## How it works

1. You hold the **Push to Talk** button and ask a question in Marathi or English
2. Gemini transcribes your voice
3. An AI guide responds in **Marathi**
4. The **map updates** automatically based on what you asked (food → restaurant, tired → jeep stand, etc.)

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Vanilla JS, TailwindCSS, Leaflet.js — single `index.html` |
| Backend | Python, FastAPI |
| AI | Google Gemini 2.5 Flash (STT + guide) + Gemini TTS (voice output) |

---

## Running it locally

### 1. Clone the repo
```bash
git clone https://github.com/kallmesid/SherpAI.git
cd SherpAI
```

### 2. Get a Gemini API key
Go to [aistudio.google.com](https://aistudio.google.com), sign in, and create a free API key.

### 3. Create a `.env` file
```bash
cp .env.example .env
```
Then open `.env` and paste your key:
```
GEMINI_API_KEY=your_key_here
```

### 4. Run the app
```bash
chmod +x start.sh
./start.sh
```

Then open **http://localhost:8000** in your browser.

> The `start.sh` script automatically creates a virtual environment and installs all dependencies — you don't need to do anything manually.

---

## Project structure

```
SherpAI/
├── app.py          # FastAPI backend — all AI logic lives here
├── index.html      # Frontend — entire UI in one file
├── start.sh        # One-click startup script
├── requirements.txt
├── .env            # Your API key (never commit this)
└── .env.example    # Safe template to share
```

---

## Want to extend it?

Here are some easy things to try:

- **Add more locations** — edit the `INTENT_COORDS` object in `index.html` to add new POIs on the map
- **Change the language** — update the system prompt in `app.py` to respond in Hindi, English, etc.
- **Add more intents** — add a new `enum` value to the `update_map` tool in `app.py` and a matching coordinate in the frontend
- **Swap the voice** — change `voice_name` in the TTS step in `app.py`. Available voices: `Aoede`, `Charon`, `Fenrir`, `Kore`, `Puck`
- **Add real GPS** — replace the mock location buttons with `navigator.geolocation.getCurrentPosition()` in `index.html`

---

## Environment variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key from aistudio.google.com |
