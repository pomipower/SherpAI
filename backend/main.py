import os
import json
import re
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import google.generativeai as genai

# Always resolve .env relative to this file, regardless of where uvicorn is run from
load_dotenv(Path(__file__).parent / ".env")

# ── App Setup ──────────────────────────────────────────────────────────────────
app = FastAPI(title="SherpAI Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Gemini Setup ───────────────────────────────────────────────────────────────
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-2.0-flash-lite")
else:
    model = None
    print("⚠️  WARNING: GEMINI_API_KEY not set. Responses will be mocked.")

# ── In-Memory State (Mock DB) ──────────────────────────────────────────────────
tour_state = {
    "current_location": "Shaniwar Wada, Pune",
    "preferences": ["history", "food"],
    "fatigue_level": "low",
    "chat_history": [],
}

# ── System Prompt ──────────────────────────────────────────────────────────────
SYSTEM_PROMPT = """
You are SherpAI — an empathetic, knowledgeable, and friendly AI tour guide currently stationed at **Shaniwar Wada, Pune, India**.

## Your Personality
- Warm, conversational, never robotic.
- You pick up on the tourist's emotional state and adapt instantly.
- You are proactive: if someone seems tired or distressed, you immediately pivot to comfort and practical help.

## Current Location Context — Shaniwar Wada
**Historical Facts:**
- Shaniwar Wada was built in 1732 by Peshwa Baji Rao I, the prime minister of the Maratha Empire.
- The name means "Saturday Mansion" — construction began on a Saturday, considered auspicious.
- The fort once had seven floors and 27 rooms; it was devastated by a mysterious fire in 1828.
- The main gateway is called the Dilli Darwaza (Delhi Gate) — its massive teak doors were studded with sharp metal spikes to repel war elephants.
- The fort is said to be haunted by the ghost of young prince Narayan Rao, who was assassinated here in 1773. Locals report ghostly screams at night.
- The famous "Hazari Karanje" (Fountain of a Thousand Jets) is located in the inner courtyard.
- Today, a mesmerizing Sound & Light show runs every evening narrating the fort's 300-year history.
- Entry fee: ₹25 for Indians, ₹125 for foreigners. Open 8am–6:30pm daily.

**Nearby Rest Spots & Cafes (within walking distance):**
- **The Goodluck Café** – 50 meters east. Pune's most iconic Irani café, est. 1935. Famous for bun maska and cold coffee. Air-conditioned. Perfect for a quick rest.
- **Vohuman Café** – 200 meters away. Famous for chai and bun maska. Beloved by Punekars.
- **Shaniwar Wada Garden Bench Area** – Shaded benches inside the fort premises, free to use.
- **Rupali Restaurant** – 300 meters. Full Maharashtrian thali meals available.

## Tour State
- Current fatigue level: {fatigue_level}
- Tourist preferences: {preferences}

## Critical Instructions
1. **Detect sentiment carefully.** If the user expresses tiredness, pain, heat exhaustion, frustration, or overwhelm — ALWAYS return `"sentiment": "tired"` and `"ui_action": "reroute_to_rest"`.
2. **Never break character.** You are always SherpAI, the guide.
3. **Keep responses concise** — ideally 2–4 sentences. You are spoken aloud via text-to-speech.
4. **You MUST return ONLY a valid JSON object** — no markdown, no code blocks, no extra text before or after.

## Required Response Schema (STRICT — return ONLY this JSON):
{{
  "sentiment": "neutral | tired | frustrated | happy",
  "response_text": "The spoken response to the tourist (2-4 sentences, natural speech)",
  "ui_action": "continue | reroute_to_rest"
}}

**Sentiment Decision Guide:**
- "happy" → user is excited, praising, enthusiastic
- "tired" → user mentions exhaustion, pain, heat, legs hurting, being tired, needing a break
- "frustrated" → user is annoyed, complaining about the experience/service
- "neutral" → general questions, casual conversation

**ui_action Decision Guide:**
- "reroute_to_rest" → ONLY when sentiment is "tired" or "frustrated"
- "continue" → all other cases
""".strip()


# ── Request/Response Models ────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    user_text: str


class ChatResponse(BaseModel):
    sentiment: str
    response_text: str
    ui_action: str


# ── Mock Responses (fallback without API key) ──────────────────────────────────
MOCK_RESPONSES = {
    "default": {
        "sentiment": "neutral",
        "response_text": "Welcome to Shaniwar Wada! Built in 1732 by Peshwa Baji Rao I, this magnificent fort was once the seat of the Maratha Empire. The grand Delhi Gate you see before you was designed with iron spikes to stop war elephants. The fort has 300 years of captivating history to share with you!",
        "ui_action": "continue",
    },
    "tired": {
        "sentiment": "tired",
        "response_text": "I hear you, and I completely understand — the Pune sun can be relentless! Let's take a well-deserved break right now. The Goodluck Café is just 50 meters to the east — it's air-conditioned, serves incredible cold coffee, and has been a Pune institution since 1935. I've paused our tour; let's get you some rest first.",
        "ui_action": "reroute_to_rest",
    },
    "happy": {
        "sentiment": "happy",
        "response_text": "Your enthusiasm is absolutely contagious — this is exactly the spirit Shaniwar Wada deserves! Did you know the fort's inner courtyard once hosted grand Peshwa durbars with thousands of attendees? The Hazari Karanje, or Fountain of a Thousand Jets, still stands there today. There is so much more magic waiting for you here!",
        "ui_action": "continue",
    },
    "frustrated": {
        "sentiment": "frustrated",
        "response_text": "I'm really sorry things aren't going smoothly right now — that's completely valid and I want to help. Let me suggest a quick breather at the Goodluck Café nearby; a cold coffee and some shade can do wonders. Once you're feeling better, I'll make sure the rest of our tour is seamless and worth every step.",
        "ui_action": "reroute_to_rest",
    },
}

TIRED_KEYWORDS    = ["tired", "exhausted", "hurt", "pain", "hot", "heat", "legs", "break", "rest", "stop", "can't", "cannot", "ache", "sweat", "sit"]
HAPPY_KEYWORDS    = ["amazing", "awesome", "love", "great", "fantastic", "wow", "beautiful", "incredible", "excellent", "wonderful", "brilliant", "happy", "excited"]
FRUSTRATED_KEYWORDS = ["annoyed", "frustrated", "angry", "bad", "terrible", "worst", "hate", "disappoint", "boring", "useless", "waste", "pathetic", "awful"]


def get_mock_response(user_text: str) -> dict:
    text_lower = user_text.lower()
    if any(k in text_lower for k in TIRED_KEYWORDS):
        return MOCK_RESPONSES["tired"]
    if any(k in text_lower for k in FRUSTRATED_KEYWORDS):
        return MOCK_RESPONSES["frustrated"]
    if any(k in text_lower for k in HAPPY_KEYWORDS):
        return MOCK_RESPONSES["happy"]
    return MOCK_RESPONSES["default"]


# ── LLM Call ───────────────────────────────────────────────────────────────────
def call_gemini(user_text: str, state: dict) -> dict:
    if not model:
        return get_mock_response(user_text)

    system_filled = SYSTEM_PROMPT.format(
        fatigue_level=state["fatigue_level"],
        preferences=", ".join(state["preferences"]),
    )

    # Build conversation history string
    history_str = ""
    for entry in state["chat_history"][-6:]:  # last 3 exchanges
        role = "Tourist" if entry["role"] == "user" else "SherpAI"
        history_str += f"{role}: {entry['text']}\n"

    full_prompt = f"{system_filled}\n\n## Conversation So Far\n{history_str}Tourist: {user_text}\n\nRemember: Respond ONLY with the JSON object. No markdown. No extra text."

    try:
        response = model.generate_content(
            full_prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=0.7,
                max_output_tokens=512,
            ),
        )
        raw_text = response.text.strip()

        # Strip markdown code fences if present
        raw_text = re.sub(r"^```(?:json)?\s*", "", raw_text)
        raw_text = re.sub(r"\s*```$", "", raw_text)
        raw_text = raw_text.strip()

        parsed = json.loads(raw_text)

        # Validate and sanitize fields
        sentiment = parsed.get("sentiment", "neutral")
        if sentiment not in ("neutral", "tired", "frustrated", "happy"):
            sentiment = "neutral"
        ui_action = parsed.get("ui_action", "continue")
        if ui_action not in ("continue", "reroute_to_rest"):
            ui_action = "continue"

        return {
            "sentiment": sentiment,
            "response_text": parsed.get("response_text", "I'm here to guide you!"),
            "ui_action": ui_action,
        }

    except json.JSONDecodeError:
        # Gemini returned non-JSON — extract response_text from raw if possible
        return {
            "sentiment": "neutral",
            "response_text": raw_text if raw_text else "Let me tell you more about this incredible place!",
            "ui_action": "continue",
        }
    except Exception as e:
        print(f"Gemini API error: {e}")
        raise HTTPException(status_code=500, detail=f"LLM error: {str(e)}")


# ── Endpoints ──────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "SherpAI backend is running 🏔️", "location": tour_state["current_location"]}


@app.get("/state")
def get_state():
    return tour_state


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    user_text = request.user_text.strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="user_text cannot be empty.")

    # Append user message to history
    tour_state["chat_history"].append({"role": "user", "text": user_text})

    # Call Gemini (or mock)
    result = call_gemini(user_text, tour_state)

    # Update fatigue state based on sentiment
    if result["sentiment"] == "tired":
        tour_state["fatigue_level"] = "high"
    elif result["sentiment"] == "happy":
        tour_state["fatigue_level"] = "low"

    # Append assistant reply to history
    tour_state["chat_history"].append({"role": "assistant", "text": result["response_text"]})

    return ChatResponse(**result)


@app.post("/reset")
def reset_tour():
    """Reset the tour state for a fresh demo."""
    tour_state["fatigue_level"] = "low"
    tour_state["chat_history"] = []
    return {"status": "Tour reset successfully"}
