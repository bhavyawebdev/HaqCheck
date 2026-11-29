# HaqCheck — Your Rights. Your Voice.

HaqCheck is an accessible, voice-first civic preparation assistant and government service directory built with React, TypeScript, Vite, and Lucide icons.

> **Disclaimer**: HaqCheck is an independent civic guidance platform. It is not affiliated with, authorized by, or an official portal of the Government of India or any state government. It does not issue official records, process applications, or collect identity documents. Always verify current fees and rules with designated government authorities.

---

## 1. Quick Start with Docker (Single Command)

No secret keys or `.env` files are required. The core app starts cleanly out-of-the-box:

```bash
docker compose up --build
```

- **Mapped Port**: Open [http://localhost:3000](http://localhost:3000) in your browser.
- The container builds the production bundle and serves it via Nginx with single-page application (SPA) routing fallback on port `3000:80`.
- To stop the container:

```bash
docker compose down
```

---

## 2. Run Locally (Node / npm)

```bash
# 1. Install dependencies
npm install

# 2. Run automated test suite (15 unit tests)
npm test

# 3. Start local development server
npm run dev -- --host 127.0.0.1 --port 3000

# 4. Build & typecheck for production
npm run build
```

---

## 3. Four Core Screens & Scope

In accordance with Hackathon Round 2 scope lock:

1. **Landing Page (`/`)**: Value proposition, service shortcuts, and interactive "How it works" civic walkthrough.
2. **Government Service Discovery (`/services`)**: Searchable, categorised catalog (Aadhaar address update, Non-Creamy Layer OBC certificate, Birth certificate registration, Ration card addition, Electricity name transfer) with keyword filtering.
3. **Voice Assistant Workspace (`/assistant?service=<id>`)**: Voice-first conversation workspace featuring centered microphone with pulsing audio indicators, multilingual language selection (English, हिन्दी, ગુજરાતી), live speech-to-text transcriptions, read-aloud voice output, and keyboard typing fallback.
4. **Personalised Guidance & Document Checklist (`/guidance?service=<id>`)**: Interactive document readiness checklist with completion progress, required proofs, official portals, application stages, and printer-friendly view.

_Ready, listening, processing, speaking, and permission-denied are states of the assistant component, not separate screens._

---

## 4. Voice Capabilities & Browser Limitations

- **Speech Recognition (`webkitSpeechRecognition` / `SpeechRecognition`)**:
  - Web Speech API is supported natively in modern Chromium browsers (Google Chrome, Microsoft Edge, Brave) and Safari.
  - Recognition requires microphone permission and a secure context (`localhost` or `HTTPS`).
  - Audio recognition may depend on browser-vendor cloud speech processing. If unavailable or blocked, an honest recovery message is displayed and the integrated keyboard input is readily available.
- **Speech Synthesis (`window.speechSynthesis`)**:
  - The assistant speaks answers aloud using native localized voices in English, Hindi, and Gujarati.
- **Multilingual Support**:
  - Supports English (`en-IN`), Hindi (`hi-IN`), and Gujarati (`gu-IN`), with smart script and keyword detection (including Hinglish and Gujlish).
- **Interruption (Barge-in)**:
  - Users can interrupt spoken guidance by tapping the mic or interrupt button to immediately start speaking again.

---

## 5. Privacy & Architecture

- **Zero Secrets / Zero API Keys Required**: Starts and operates completely without external credentials.
- **Client-Side Privacy**: No login, sign-up, passwords, backend database, tracking, or document uploads. Document checklist state is saved in temporary browser session storage. No biometric numbers or sensitive personal identity data is stored.
- **Automated Verification**:
  - Build check: `npm run build` (TypeScript + Vite)
  - Full test suite: `npm test` (15/15 unit tests passing)
    - `tests/voiceSession.test.mjs`: 8/8 deterministic voice session lifecycle & cancellation tests.
    - `tests/conversationState.test.mjs`: 7/7 deterministic state machine tests covering Aadhaar Journeys A & B, Head of Family flow, UIDAI Standard Certificate, multilingual intent detection (EN/HI/GU), and unsupported query handling.
