# HaqCheck Pitch Deck Structure & Script (Hackathon Round 2)

Judges read words, not pictures. This document provides the verbatim, structured text covering the four required pitch deck areas with sourced data, zero fabricated claims, and clear assumptions.

---

## Slide 1: Problem & Solution
- **The Problem**: Over 1.4 billion citizens regularly interact with government civic services (Aadhaar, Non-Creamy Layer OBC, Birth registration, Ration cards, Electricity transfers). Millions face rejection, repeated physical visits, and delays because of fragmented, convoluted document requirements written in confusing bureaucratic jargon.
- **Who has it**: Working-class citizens, rural families, small business owners, and non-English-speaking communities across India who struggle with traditional text-heavy government portals.
- **The Solution (HaqCheck)**: A voice-first, accessible civic assistant that speaks with citizens in their native tongue (English, हिन्दी, ગુજરાતી). Users tap the microphone to explain their situation in plain words, and HaqCheck translates bureaucratic criteria into an interactive, step-by-step document checklist and verified application path.

---

## Slide 2: Target Users & Market Sizing (TAM, SAM, SOM)
- **Total Addressable Market (TAM)**:
  - ~950 million Internet users in India (TRAI & IAMAI report, 2024).
  - Voice searches in India are growing at 270% annually, with Hindi and regional voice queries dominating new internet adopters (Google India "Year in Search").
- **Serviceable Addressable Market (SAM)**:
  - ~400+ million non-English-first regional language internet users needing civic document preparation (identity, subsidies, utility registrations).
- **Serviceable Obtainable Market (SOM)**:
  - Initial 2.5 million citizens across urban and semi-urban clusters in Gujarat, Maharashtra, and North India requiring identity and welfare documentation guidance in Year 1.
- *Assumption*: Based on official census identity update statistics (over 100M+ Aadhaar updates handled annually by UIDAI).

---

## Slide 3: Technology Architecture, Voice Tools & Fallbacks
- **Frontend Stack**: React 18, TypeScript, Vite, Tailwind CSS, Lucide icons.
- **Voice Technology**:
  - Native Web Speech API (`SpeechRecognition` & `SpeechSynthesis`) running client-side.
  - Zero external paid proprietary voice API keys required for core functionality.
  - Multilingual TTS pipeline with automatic language detection (Devanagari, Gujarati, Latin/Hinglish).
  - Barge-in interrupt mechanism: users can speak over the assistant at any time.
- **Dependency & Cost Risk Mitigation**:
  - Because HaqCheck runs client-side speech synthesis and recognition directly through browser primitives, operating cost per interaction is **₹0** for core queries.
  - If a browser speech engine fails or the device lacks microphone access, the UI seamlessly falls back to inline keyboard input without crashing or breaking the workflow.
  - Civic rule-matching uses verified deterministic local service matrices, eliminating LLM hallucination and unpredictability.

---

## Slide 4: Launch Plan, First Users & Scalable Growth
- **Phase 1: Pilot & Community Outreach (Months 1–3)**:
  - Deploy via Common Service Centres (CSCs), cyber cafes, and community WhatsApp helplines in Gujarat and Delhi NCR.
  - Target first 25,000 users navigating Aadhaar updates and Non-Creamy Layer certificates for admissions and government job recruitments.
- **Phase 2: Regional Language Expansion (Months 4–6)**:
  - Add Marathi, Tamil, and Bengali voice models.
  - Form partnerships with civic NGOs and public library kiosks.
- **Phase 3: Deep Offline & Service Expansion (Months 7–12)**:
  - Expand catalog to state welfare schemes (PM-Kisan, Ayushman Bharat, Ladli Behna).
  - Introduce Progressive Web App (PWA) offline checklist caching for remote areas with intermittent 2G/4G connectivity.
