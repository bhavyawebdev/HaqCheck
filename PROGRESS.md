# HaqCheck — Hackathon Round 2 Progress & Submission Audit

**Last Updated**: 29 November 2026  
**Status**: Ready for Final Submission Review

---

## 1. Hackathon Deliverables Audit Checklist

| Item                       | Status       | Verification Evidence                                                                                                                                                                               |
| -------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Public GitHub Code**     | ✅ Compliant | Repository is clean and pushed to GitHub `origin/main` (`b69b518`).                                                                                                                                 |
| **Docker Compose**         | ✅ Compliant | `docker-compose.yml` configures single-command start: `docker compose up --build`. Validated with `docker compose config`.                                                                          |
| **Port Mapping**           | ✅ Compliant | Maps `3000:80` (container listens on 80 via Nginx with SPA routing fallback). Opens directly on `http://localhost:3000`.                                                                            |
| **Zero Secret Keys**       | ✅ Compliant | App starts and displays main screen without any secret keys or paid APIs.                                                                                                                           |
| **`.env.example`**         | ✅ Compliant | Created `.env.example` with non-mandatory placeholders. App runs without `.env`.                                                                                                                    |
| **Substantive Code**       | ✅ Compliant | Built with custom React/TS components, complete localized speech engine (`multilingualAssistant.ts`), custom lifecycle voice management (`voiceSession.ts`). Over 2,000+ lines of original code.    |
| **Four Screen Scope**      | ✅ Compliant | 1. Landing Page (`/`), 2. Service Discovery (`/services`), 3. Voice Assistant Workspace (`/assistant`), 4. Document Checklist & Guidance (`/guidance`). Zero extraneous login, auth, or fake forms. |
| **Design Rules**           | ✅ Compliant | Warm off-white (`#fafbf8`) and forest green (`#184d3b`), restrained border radii, accessible focus outlines, mobile responsive (`≤ 540px`, `≤ 380px`).                                              |
| **Automated Tests**        | ✅ Compliant | `npm test` runs 15/15 tests across `voiceSession.test.mjs` (8/8) and `conversationState.test.mjs` (7/7). Production build passes with `npm run build`.                                              |
| **Independent Disclaimer** | ✅ Compliant | Clear disclaimer visible across site and README stating independence from official government portals.                                                                                              |

---

## 2. Mandatory Artifacts Status

1. **GitHub Repository**: [https://github.com/bhavyawebdev/HaqCheck](https://github.com/bhavyawebdev/HaqCheck)
2. **Docker Run Command**: `docker compose up --build` -> `http://localhost:3000`
3. **Pitch Deck Script**: Outlined in [`PITCH_DECK_OUTLINE.md`](./PITCH_DECK_OUTLINE.md) (covers all 4 mandatory points with readable text).
4. **YouTube Demo Video (≤ 3 minutes)**: Script & guidelines outlined below.

---

## 3. YouTube Demo Video Recording Guide (≤ 3 Minutes)

- **0:00 - 0:30 (Hook & Problem)**:
  - Open on Landing Page (`/`). Briefly state the problem: citizens get turned away from government offices because of confusing document rules.
- **0:30 - 1:30 (Voice Assistant Demo - Core Feature)**:
  - Navigate to `/assistant`.
  - Hear proactive spoken greeting: _"Hi sir, how may I help you?"_.
  - Tap the center microphone and ask a real question in English, Hindi, or Gujarati:
    - Example (Hindi): _"आधार कार्ड में पता बदलना है, कौन से दस्तावेज चाहिए?"_
    - Example (English): _"I want to update address in Aadhaar."_
  - Show the live transcript appearing, followed by the assistant reading out the exact guidance aloud.
  - Demonstrate barge-in interrupt by tapping the mic while it's speaking.
- **1:30 - 2:15 (Service Discovery & Checklist)**:
  - Jump to `/services`, show filter tags (Identity, Certificates, Household).
  - Open `/guidance?service=aadhaar`. Show the interactive document checklist, progress bar, application steps, and print button.
- **2:15 - 2:50 (Architecture, Zero-Key, Docker & Privacy)**:
  - Highlight client-side privacy (no storage of citizen identity documents, no tracking, zero secret keys needed).
  - Show single command `docker compose up --build`.
- **2:50 - 3:00 (Call to Action)**:
  - Conclude: HaqCheck empowers everyday citizens to claim their rights with confidence.
