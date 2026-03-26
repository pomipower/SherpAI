"""
AI Voice Travel Guide - Backend
Pipeline: Audio → STT (Gemini) → Guide Response (Gemini Flash) → TTS (Gemini TTS)
All in Marathi!
"""

import base64
import json
import os
import wave
import io
from pathlib import Path

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from google import genai
from google.genai import types

load_dotenv()

# ── App Setup ──────────────────────────────────────────────────────────────────
app = FastAPI(title="AI Sinhagad Tour Guide")

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
if not GEMINI_API_KEY:
    print("⚠️  WARNING: GEMINI_API_KEY environment variable not set!")

client = genai.Client(api_key=GEMINI_API_KEY)

# ── Tool Definition ────────────────────────────────────────────────────────────
update_map_tool = types.Tool(
    function_declarations=[
        types.FunctionDeclaration(
            name="update_map",
            description=(
                "Update the map to show navigation to a destination. "
                "Call with 'restaurant' if user asks about food or eating. "
                "Call with 'jeep_stand' if user is tired, lazy, or wants a ride. "
                "Call with 'trek_path' if user wants to walk, hike, or explore."
            ),
            parameters=types.Schema(
                type=types.Type.OBJECT,
                properties={
                    "destination_type": types.Schema(
                        type=types.Type.STRING,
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
    html_path = Path(__file__).parent / "index.html"
    if not html_path.exists():
        raise HTTPException(status_code=404, detail="index.html not found")
    return FileResponse(html_path, media_type="text/html")


@app.post("/chat")
async def chat(
    audio: UploadFile = File(...),
    preferences: str = Form(...),
    current_location: str = Form(...),
):
    # ── Parse preferences ──────────────────────────────────────────────────────
    try:
        prefs = json.loads(preferences)
        vibe = prefs.get("vibe", "General")
        activity_level = prefs.get("activity_level", "Moderate")
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid preferences JSON")

    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio received")

    mime_type = audio.content_type or "audio/webm"
    print(f"📥 Received audio: {len(audio_bytes)} bytes, type: {mime_type}")

    # ══════════════════════════════════════════════════════════════════════════
    # STEP 1 — Speech to Text
    # ══════════════════════════════════════════════════════════════════════════
    try:
        audio_part = types.Part.from_bytes(data=audio_bytes, mime_type=mime_type)

        stt_response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                audio_part,
                "Transcribe exactly what the person said in this audio. "
                "Return only the transcription text, nothing else. "
                "If you cannot hear anything clearly, return: [silence]"
            ],
        )
        transcription = stt_response.text.strip()
        print(f"🎤 Transcription: {transcription}")

        if not transcription or transcription == "[silence]":
            raise HTTPException(status_code=400, detail="No speech detected in audio")

    except HTTPException:
        raise
    except Exception as e:
        print(f"STT error: {e}")
        raise HTTPException(status_code=500, detail=f"Speech-to-text error: {str(e)}")

    # ══════════════════════════════════════════════════════════════════════════
    # STEP 2 — Generate Guide Response in Marathi
    # ══════════════════════════════════════════════════════════════════════════
    system_prompt = (
        f"तू सिंहगड किल्ल्यावरील एक मैत्रीपूर्ण आणि जाणकार AI टूर गाइड आहेस. "
        f"सध्या पर्यटक येथे आहे: {current_location}. "
        f"त्यांची आवड: {vibe}. "
        f"त्यांची ऍक्टिव्हिटी पातळी: {activity_level}. "
        f"नेहमी मराठीत उत्तर दे. फक्त 1-2 छोट्या, संवादी वाक्यांत बोल. "
        f"जर पर्यटकाने जेवण किंवा खाण्याबद्दल विचारले → update_map ला 'restaurant' सह कॉल कर. "
        f"जर पर्यटक थकलेला असेल किंवा जीपची मागणी करत असेल → update_map ला 'jeep_stand' सह कॉल कर. "
        f"जर पर्यटकाला चालायचे असेल किंवा ट्रेक करायचा असेल → update_map ला 'trek_path' सह कॉल कर. "
        f"उत्साही आणि स्थानिक गाइडसारखे बोल."
    )

    try:
        guide_response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=f"पर्यटक म्हणाला: {transcription}",
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                tools=[update_map_tool],
                temperature=0.8,
            ),
        )

        marathi_text = None
        intent = None

        for part in guide_response.candidates[0].content.parts:
            if hasattr(part, "function_call") and part.function_call:
                intent = part.function_call.args.get("destination_type")
                print(f"🗺️  Intent: {intent}")
            elif hasattr(part, "text") and part.text:
                marathi_text = part.text.strip()
                print(f"💬 Guide response: {marathi_text}")

        if not marathi_text:
            marathi_text = "सिंहगड किल्ल्यावर आपले स्वागत आहे!"

    except Exception as e:
        print(f"Guide response error: {e}")
        raise HTTPException(status_code=500, detail=f"Guide response error: {str(e)}")

    # ══════════════════════════════════════════════════════════════════════════
    # STEP 3 — Text to Speech in Marathi
    # ══════════════════════════════════════════════════════════════════════════
    audio_base64 = None
    try:
        tts_response = client.models.generate_content(
            model="gemini-2.5-flash-preview-tts",
            contents=marathi_text,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(
                            voice_name="Aoede"
                        )
                    )
                ),
            ),
        )

        for part in tts_response.candidates[0].content.parts:
            if part.inline_data and part.inline_data.mime_type.startswith("audio"):
                raw_audio = part.inline_data.data
                wav_bytes = pcm_to_wav(raw_audio, sample_rate=24000, channels=1, sample_width=2)
                audio_base64 = base64.b64encode(wav_bytes).decode("utf-8")
                print(f"🎵 TTS audio: {len(raw_audio)} bytes PCM → {len(wav_bytes)} bytes WAV")
                break

    except Exception as e:
        print(f"TTS error: {e}")
        audio_base64 = None

    # ── Return to frontend ─────────────────────────────────────────────────────
    return JSONResponse({
        "audio_base64": audio_base64,
        "intent": intent,
        "text": marathi_text,
        "transcription": transcription,
        "audio_mime": "audio/wav",
    })


def pcm_to_wav(pcm_data: bytes, sample_rate: int, channels: int, sample_width: int) -> bytes:
    """Wrap raw PCM bytes in a WAV container so browsers can play it."""
    buffer = io.BytesIO()
    with wave.open(buffer, 'wb') as wf:
        wf.setnchannels(channels)
        wf.setsampwidth(sample_width)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm_data)
    return buffer.getvalue()


if __name__ == "__main__":
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
