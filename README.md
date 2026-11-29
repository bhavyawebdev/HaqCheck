# HaqCheck
A responsive civic-service directory and preparation assistant built with React, TypeScript, Vite, and Lucide icons.

## Run locally
- `npm install` if dependencies are missing.
- `npm run dev -- --host 127.0.0.1`
- Open http://127.0.0.1:5173
- `npm run build` checks TypeScript and generates production files in `dist`.

## Pages
- `/`: introduction, service shortcuts, and the How it works section.
- `/services`: searchable directory with category filters and an empty-results state.
- `/guidance?service=<id>`: service-specific documents, preparation progress, application steps, print view, and official portal.
- `/assistant?service=<id>`: text and browser speech input, suggested questions, service selector, and read-aloud responses.

The six-screen developer switcher has been removed from the live interface. Idle, conversation, listening, error, and audio playback are states of one assistant page.

Navigation uses browser history and supports direct links and refreshes. The existing nginx configuration serves the SPA for these routes.

## Data and privacy
Document checkmarks are stored in sessionStorage per service. Conversations stay in component memory and clear when leaving the assistant. No backend, account, document upload, or application submission is implemented.

The assistant uses keyword matching and the local service directory. It is not connected to an AI model or government records. Speech recognition depends on browser support and may use the browser vendor's speech service. English, Hindi, and Gujarati are voice input options; response text and read-aloud output are English. Microphone failures show an actual error and retain keyboard input; they do not simulate speech.

Service data in `src/data/servicesData.ts` is inherited preparation content, not independently verified current government policy. The interface directs users to official authorities to confirm fees and requirements. Verify the catalog before public launch.

## Design
Forest green and soft sage, consistent typography, accessible focus states, responsive navigation, keyboard-friendly forms, reduced-motion support, and print styling for guides. No API keys or extra packages are needed for the redesign.

## Validation
See `REDESIGN-REVIEW.md` for the browser checks and known limits.


## Voice-first interaction update
Ask HaqCheck now has a large centered microphone that remains sticky while users review the inline document guide. The keyboard input is an optional collapsed fallback.

A user starts recording explicitly. Five seconds of browser-detected silence closes recognition and submits the collected transcript once. Five seconds without a transcript closes without submitting. Speech activity resets the silence deadline; browser recognition restarts retain the same deadline and accumulated transcript. Cancel, language changes, errors, and leaving the page dispose of the recording and timers. Send now is also available.

The submission target remains the existing local HaqCheck response handler. No AI backend or credentials are configured. Real speech detection depends on browser support and speech-service event timing.

Validation: `node --test tests/voiceSession.test.mjs` passes eight deterministic lifecycle tests. `npm run build` passes. Browser checks confirmed the centered mic, inline document checklist, and no horizontal overflow at 390px. Live microphone capture was not exercised.

## Current entry points (29 November 2026)
The live app uses `src/App.tsx`, `src/product.tsx`, and `src/index.css`. Legacy prototype pages/components are retained but no longer imported. Routes are `/`, `/services`, `/guidance?service=<id>`, and `/assistant?service=<id>`. See `REDESIGN-REVIEW.md` for the latest validation and backup location.
