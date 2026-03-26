"""
AI Voice Travel Guide - Backend
FastAPI app that handles voice input/output via Google Gemini 2.5 Flash
"""
from dotenv import load_dotenv
load_dotenv()
import base64
import json
import os
import tempfile
from pathlib import Path

import uvicorn
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from google import genai
from google.genai import types
from google.genai.types import HttpOptions

# ── App Setup ──────────────────────────────────────────────────────────────────
app = FastAPI(title="AI Sinhagad Tour Guide")

# Load the Gemini API key from environment
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
if not GEMINI_API_KEY:
    print("⚠️  WARNING: GEMINI_API_KEY environment variable not set!")

# Initialise the Gemini client (new google-genai SDK)
client = genai.Client(
    api_key=GEMINI_API_KEY,
    http_options=HttpOptions(api_version="v1alpha")
)

# ── Gemini Tool Definition ─────────────────────────────────────────────────────
# This tells Gemini it can call `update_map` when routing intent is detected.
update_map_tool = types.Tool(
    function_declarations=[
        types.FunctionDeclaration(
            name="update_map",
            description=(
                "Call this to update the map when the user wants to navigate "
                "somewhere. Use 'restaurant' for food, 'jeep_stand' for lazy/tired "
                "users who want a jeep ride, and 'trek_path' for active users "
                "who want to walk or trek."
            ),
            parameters=types.Schema(
                type=types.Type.OBJECT,
                properties={
                    "destination_type": types.Schema(
                        type=types.Type.STRING,
                        description="One of: 'restaurant', 'jeep_stand', 'trek_path'",
                        enum=["restaurant", "jeep_stand", "trek_path"],
                    )
                },
                required=["destination_type"],
            ),
        )
    ]
)

# ── Routes ─────────────────────────────────────────────────────────────────────

@app.get("/")
async def serve_frontend():
    """Serve the main index.html frontend."""
    html_path = Path(__file__).parent / "index.html"
    if not html_path.exists():
        raise HTTPException(status_code=404, detail="index.html not found")
    return FileResponse(html_path, media_type="text/html")


@app.post("/chat")
async def chat(
    audio: UploadFile = File(..., description="Audio blob from browser (webm/wav)"),
    preferences: str = Form(..., description="JSON string with vibe, activity_level"),
    current_location: str = Form(..., description="Human-readable location name"),
):
    """
    Main voice chat endpoint.
    Receives audio + context → Gemini 2.5 Flash → returns audio + intent.
    """
    # ── Parse preferences ──────────────────────────────────────────────────────
    try:
        prefs = json.loads(preferences)
        vibe = prefs.get("vibe", "General")
        activity_level = prefs.get("activity_level", "Moderate")
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid preferences JSON")

    # ── Read the uploaded audio bytes ─────────────────────────────────────────
    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio file received")

    # Determine MIME type from the uploaded file's content type
    mime_type = audio.content_type or "audio/webm"

    # ── Build the System Prompt ────────────────────────────────────────────────
    system_prompt = (
        f"You are a friendly, knowledgeable AI Travel Guide at Sinhagad Fort, Pune, India. "
        f"The user is currently at: {current_location}. "
        f"Their vibe/interest is: {vibe}. "
        f"Their activity level preference is: {activity_level}. "
        f"Listen carefully to the user's audio message and respond naturally in 1-2 short, "
        f"conversational sentences, as if you're a local guide standing next to them. "
        f"Be warm, enthusiastic, and specific to Sinhagad Fort. "
        f"If the user asks about food, snacks, or eating → call update_map with 'restaurant'. "
        f"If the user mentions being tired, lazy, or wanting a ride → call update_map with 'jeep_stand'. "
        f"If the user wants to walk, explore, or trek → call update_map with 'trek_path'. "
        f"Always respond in audio. Keep it brief and friendly."
    )

    # ── Call Gemini 2.5 Flash with audio input ─────────────────────────────────
    try:
        # Build the audio part for Gemini
        audio_part = types.Part.from_bytes(data=audio_bytes, mime_type=mime_type)

        # Configure response modality to include AUDIO
        # Gemini 2.5 Flash supports multimodal output
        generation_config = types.GenerateContentConfig(
           system_instruction=system_prompt,
           tools=[update_map_tool],
           response_modalities=["TEXT"],
           temperature=0.8,
        )

        response = client.models.generate_content(
        model="gemini-2.5-flash",
            contents=[{"role": "user", "parts": [{"text": "The user sent a voice message. Respond as their tour guide based on the system prompt."}]}],
            config=generation_config,
        )

    except Exception as e:
        print(f"Gemini API error: {e}")
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")

    # ── Extract audio output and tool call from response ──────────────────────
    audio_base64 = None
    intent = None
    text_response = None

    for candidate in response.candidates:
        for part in candidate.content.parts:

            # Check for function call (map update intent)
            if part.function_call:
                fc = part.function_call
                if fc.name == "update_map":
                    intent = fc.args.get("destination_type")
                    print(f"🗺️  Map intent detected: {intent}")

            # Check for inline audio data
            elif part.inline_data and part.inline_data.mime_type.startswith("audio"):
                audio_base64 = base64.b64encode(part.inline_data.data).decode("utf-8")
                print(f"🎵 Audio response received ({len(part.inline_data.data)} bytes)")

            # Capture text response as fallback
            elif part.text:
                text_response = part.text
                print(f"💬 Text response: {text_response[:100]}")

    # ── Fallback: if no audio from Gemini, use text-to-speech via browser ─────
    # If Gemini didn't return audio (model limitation), we send text for TTS
    if not audio_base64 and text_response:
        print("⚠️  No audio from Gemini, falling back to text for browser TTS")

    # ── Return JSON to frontend ────────────────────────────────────────────────
    return JSONResponse({
        "audio_base64": audio_base64,       # Base64 WAV/PCM audio or None
        "intent": intent,                    # "restaurant" | "jeep_stand" | "trek_path" | None
        "text": text_response or "",        # Fallback text for browser TTS
        "audio_mime": "audio/wav",          # MIME type for the audio
    })


# ── Entry Point ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
