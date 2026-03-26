# SherpAI 🏔️ — Voice-First AI Tour Guide

> A hyper-contextual, voice-first AI tour guide prototype built for the Tesseract VIT Hackathon.
> Currently set at **Shaniwar Wada, Pune**. Powered by **Gemini 1.5 Flash**.

---

## Project Structure

```
SherpAI_v1/
├── backend/
│   ├── main.py          # FastAPI server + Gemini integration
│   ├── requirements.txt
│   ├── .env             # ← Add your GEMINI_API_KEY here
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx      # Main UI component
│   │   ├── index.css    # Tailwind + custom animations
│   │   └── main.jsx     # React entry point
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
└── .venv/               # Python virtual environment
```

---

## Prerequisites

- Python 3.9+ with `.venv` already created
- Node.js 18+
- A **Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)

---

## Setup & Running

### 1. Add your Gemini API Key

Edit `backend/.env`:

```
GEMINI_API_KEY=your_actual_api_key_here
```

> **Without this key**, the app runs in **mock mode** with pre-written responses (still demonstrates the full happy path!).

---

### 2. Start the Backend

Open a terminal and run (from the project root):

```powershell
# Activate venv
.\.venv\Scripts\activate

# Start FastAPI server
uvicorn backend.main:app --reload --port 8000
```

The backend will be available at: `http://localhost:8000`
Check it's running: `http://localhost:8000/`

---

### 3. Start the Frontend

Open a **second terminal** and run:

```powershell
cd frontend
npm run dev
```

The frontend will be available at: `http://localhost:5173`

---

## Happy Path Demo Script

| Turn | You say... | SherpAI does... |
|------|-----------|-----------------|
| 1 | *"Tell me about this fort"* | Returns rich historical facts about Shaniwar Wada |
| 2 | *"I'm exhausted and my legs hurt, it's too hot"* | Detects `tired` sentiment → UI shifts to cool blue → shows rest stop banner → suggests Goodluck Café |

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/`      | Health check |
| `GET`  | `/state` | View current tour state |
| `POST` | `/chat`  | Send user message, receive AI response |
| `POST` | `/reset` | Reset tour state for fresh demo |

### POST `/chat` Request Body:
```json
{ "user_text": "Tell me about this fort" }
```

### Response:
```json
{
  "sentiment": "neutral | tired | frustrated | happy",
  "response_text": "The spoken response text",
  "ui_action": "continue | reroute_to_rest"
}
```

---

## Sentiment → UI Mapping

| Sentiment | Orb Color | Background Tint | Status Label |
|-----------|-----------|-----------------|--------------|
| `neutral` | Indigo/Violet | Soft indigo | 🗺️ Exploring |
| `happy` | Emerald/Teal | Soft green | 🌟 Loving it! |
| `tired` | Sky/Blue | Soft blue | ☕️ Taking a break |
| `frustrated` | Orange/Amber | Soft orange | 🤝 Working on it |

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Web Speech API
- **Backend**: FastAPI, Uvicorn, Google Gemini 1.5 Flash
- **Voice**: Native browser `SpeechRecognition` (STT) + `speechSynthesis` (TTS)
