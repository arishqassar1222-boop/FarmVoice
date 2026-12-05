# FarmVoice

AI voice assistant for Indian farmers. Ask questions by voice in your own language and get simple answers on screen and by voice.

## How it works
Speak, speech to text (browser), AI answer (Gemini via secure backend), then text and spoken answer.
Without an AI key the app runs in a clearly labelled demo mode.

## Run
1. Install Node.js
2. npm install
3. Create a .env file with GEMINI_API_KEY=your_key, GEMINI_MODEL=gemini-3.1-flash-lite, PORT=3000
4. npm start
5. Open http://localhost:3000 in Chrome

## Safety
No exact pesticide doses, no yield or profit promises, no certain diagnosis. Serious problems go to a local agriculture expert.

## Social impact
Many farmers cannot read or type easily. Voice in their own language makes useful information accessible.

## Run with Docker

    docker compose up --build

Then open http://localhost:3000

No API key is needed to start the app. Without a key it shows clearly labelled demo answers.
To get real AI answers, set GEMINI_API_KEY (see .env.example). The key stays on the server only.
