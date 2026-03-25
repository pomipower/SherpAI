Here is the exact `README.md` file your PPT Lead needs to commit to the repository right now. It is formatted to look like a professional, top-tier hackathon submission, checking all the boxes the judges are looking for regarding architecture and setup instructions. 

Tell them to copy this entire block, paste it into a file named `README.md` in the root of your GitHub repository, fill in your team's names at the bottom, and push it. 

***

```markdown
# 🏔️ SherpAI: The Hyper-Contextual AI Voice Companion

![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Python](https://img.shields.io/badge/python-3670A0?style=for-the-badge&logo=python&logoColor=ffdd54)
![Gemini](https://img.shields.io/badge/Google%20Gemini-8E75B2?style=for-the-badge&logo=google%20gemini&logoColor=white)

## 📌 Overview
Traditional audio guides are static, and staring at maps ruins the travel experience. **SherpAI** is a voice-first, hyper-contextual local guide built for the modern traveler. 

Moving beyond simple Q&A bots, SherpAI dynamically generates itineraries, retains deep multi-turn conversational context, and utilizes real-time sentiment analysis to adapt tours on the fly (e.g., pausing the tour and suggesting a cafe if the user sounds exhausted).

**Built for Tesseract '26 Hackathon - Track: AI Voice Agents**

## ✨ Key Features
* **Audio-First Immersion:** 100% hands-free interaction utilizing native Web Speech APIs.
* **Hyper-Contextual Memory:** The AI tracks the "Tour State" (location, preferences, fatigue level) across multiple conversational turns.
* **Real-Time Emotional Routing:** Detects user sentiment from voice transcripts and dynamically overrides the itinerary if the user is tired, frustrated, or rushed.

## 🏗️ System Architecture
1. **Frontend (React + Vite):** Captures user audio via the Web Speech API, converts it to text, and handles Text-to-Speech (TTS) output. Displays dynamic UI changes based on sentiment.
2. **Backend (Python FastAPI):** Acts as the orchestration layer. Manages the JSON "User State" and routes payloads.
3. **Intelligence (Google Gemini 1.5 Flash):** Processes text + state via strict Function Calling to extract intent, generate empathetic responses, and return structured JSON actions.

## 🚀 Local Setup & Installation

### Prerequisites
* Node.js (v18+)
* Python (3.9+)
* Google Gemini API Key

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/SherpAI.git](https://github.com/YOUR_USERNAME/SherpAI.git)
cd SherpAI
```

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use `venv\Scripts\activate`
pip install -r requirements.txt

# Create a .env file and add your GEMINI_API_KEY
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Run the server
uvicorn main:app --reload
```
*The backend will be running on `http://localhost:8000`*

### 3. Frontend Setup (React)
```bash
cd frontend
npm install
npm run dev
```
*The frontend will be running on `http://localhost:5173`*

## 👥 Team
* **[Name 1]** - [Role]
* **[Name 2]** - [Role]
* **[Name 3]** - [Role]
* **[Name 4]** - [Role]
* **[Name 5]** - [Role]
* **[Name 6]** - [Role]

---
*Built with ❤️ for Tesseract '26*
```

***

Once your teammate has pushed this to the repository, you have officially secured the documentation points. 

Which engine block are we building first? Would you like the React boilerplate for the Web Speech API so your frontend team can start testing the microphone, or the FastAPI/Gemini logic so we can test the sentiment analysis?
