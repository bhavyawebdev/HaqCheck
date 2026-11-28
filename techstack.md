HaqCheck — Technical Stack & Implementation Rules
Hackathon: Wispr Flow × Scaler Voice-First Hackathon
Theme: Civic Services | Platform: Responsive web application
Budget: ₹0 | Team: Solo development | Submission: 30 November 2026, 11:59 PM (per supplied project brief)

1. Mandatory engineering constraints

- Build a functional voice-first prototype, not a static UI demo.
- Provide a public GitHub repository, root docker-compose.yml, README and reproducible startup instructions.
- Application must start without manually supplied secret keys, paid APIs or cloud accounts.
- Include at least 300 lines of original project code; do not rely on generated dependency files to meet this threshold.
- Prepare a three-minute demo video and PDF pitch deck.
- Require email/password login before accessing the assistant. No guest access.
- Voice is the only conversational input; read-only transcripts are permitted.
- Prioritize Gujarat services and English, Hindi and Gujarati. Only advertise verified, implemented services.

2. Frontend
   Technology Use
   React Reusable UI components
   Vite Development server and production build
   TypeScript Typed components, API contracts and state
   Tailwind CSS Responsive styling and design tokens
   React Router Public and protected page routes
   Zustand Voice session and language state
   React Hook Form + Zod Login and registration validation
   Lucide React Consistent functional icons
   i18next + react-i18next Localized interface and messages
   Native Fetch API Same-origin REST requests

Implement landing, authentication, language selection, service selection, voice interaction, readiness checklist/report, saved services and profile/history as required by the PRD. Reuse components for permission, network, empty and error states. Use the final exported UI as the visual source of truth. The retrieved PRD specifies Graphite #191919, Canvas #F4F4EF and Acid Lime #D5ED76; if the final approved screens supersede these, use their tokens consistently. Fonts: Schibsted Grotesk, General Sans, IBM Plex Mono, Noto Sans Devanagari and Noto Sans Gujarati as applicable; bundle licensed font assets locally. No Inter, Poppins, pill-shaped UI, decorative emojis or unnecessary animations. Use the actual HaqCheck logo and favicon. 3. Backend
Technology Use
Node.js 24 LTS Proposed server runtime
Express REST API and middleware
TypeScript Typed backend contracts
Mongoose MongoDB data access
Zod Server-side validation
bcryptjs Password hashing
jsonwebtoken Signed authentication tokens
cookie-parser HTTP-only cookie handling
Helmet Security headers
express-rate-limit Login and API abuse protection
Node.js crypto Generate local signing secret at startup
Fuse.js Fuzzy service and intent matching

Use modular routes, controllers, services, middleware, models and knowledge-base modules. Never trust client-supplied user IDs for authorization. Validate every request and return consistent error responses. Use same-origin API routing through Nginx; CORS is not required for the default deployment. 4. Database
MongoDB Community Edition + Mongoose, running in Docker with a persistent named volume. No MongoDB Atlas account is required. Pin a supported MongoDB image version and dependency lockfiles before submission.
Collection Main fields
users name, normalized unique email, passwordHash, preferredLanguage, timestamps
voiceSessions userId, serviceId, locale, status, minimal structured context, timestamps
savedChecklists userId, serviceId, item statuses, knowledgeVersion, timestamps
savedServices userId, serviceId, timestamps

History is derived from voiceSessions; do not duplicate it in a separate collection. Index userId and timestamps for history; use compound uniqueness for saved services. Keep the canonical civic-service knowledge base in version-controlled JSON, not duplicated in MongoDB. Do not store microphone recordings or identity document numbers. Persist only necessary session summaries and provide deletion controls. 5. Voice-first engine
Technology Use
Web Speech API SpeechRecognition / webkitSpeechRecognition Speech-to-text, interim transcripts
SpeechSynthesis / SpeechSynthesisUtterance Spoken responses and replay
navigator.mediaDevices.getUserMedia Microphone permission and waveform input
Web Audio API AnalyserNode Real microphone waveform
Custom voice state machine Turn-taking, cancellation and error recovery

Locales: en-IN, hi-IN, gu-IN. Feature-detect APIs and available TTS voices. Use one explicit user gesture to begin a session. Stop recognition while TTS plays, then resume recognition after speech ends when supported; prevent duplicate listeners and stale callbacks. On Cancel, abort recognition, cancel synthesis, stop audio tracks and invalidate pending requests. Handle no speech, permission denial, unsupported browser, unavailable locale and network errors. Never silently pretend speech succeeded or switch to a text chatbot. Mixed-language matching is best effort, not guaranteed automatic language detection.

Important limitation: Browser speech recognition may use external browser-provider servers and require internet access. Speech synthesis voices vary by device. Test actual Gujarati, Hindi and English speech on the demo browser before claiming support. Local app startup is keyless, not necessarily fully offline voice processing. Disclose external speech processing before microphone use. Use localhost for the demo or HTTPS for remote microphone access. 6. Civic intelligence and knowledge base
Use a deterministic, source-grounded conversational engine for the hackathon MVP: no mandatory LLM, embeddings API, paid speech API or GPU. Fuse.js plus curated multilingual aliases identifies a service; explicit rules collect jurisdiction, purpose and document readiness. Ask a voice clarification if matching is ambiguous. Generate spoken responses from localized templates and verified structured records. Do not claim generative AI or general-purpose language understanding unless actually implemented.

Each service record contains stable ID, localized titles and aliases, applicable jurisdiction, eligibility rules, required/conditional documents, fee information, office guidance, steps, official source URLs, last verification date and knowledge version. Store unknown fees or office information as null and communicate uncertainty. Never invent requirements or guarantee government approval.

Start with a small verified Gujarat-focused service set, such as income certificate, non-creamy layer certificate and Aadhaar address update; expand only after validating sources and functionality. These are proposed priorities, not claims of completed research. Compute readiness from applicable required items; explain missing/unknown items separately and avoid claiming official eligibility or approval. Provide official links and directions only for verified destinations. 7. Reports and external links
Use a print-friendly HTML checklist and browser Print / Save as PDF for multilingual reports; this avoids PDF font-embedding complexity. Use official service URLs and ordinary Google Maps directions links where verified, with no Maps API key. Do not implement government submission, appointment booking, payments, OCR, document scanning or uploads. 8. API contract (proposed)
Method Route Purpose
GET /api/health Application/database readiness
POST /api/auth/register Account creation
POST /api/auth/login Sign in
POST /api/auth/logout Clear session cookie
GET /api/auth/me Current user
PATCH /api/users/me Language/profile preferences
GET /api/services Supported services
GET /api/services/:id Verified service record
POST /api/sessions Start voice session
POST /api/sessions/:id/turn Process recognized speech
POST /api/sessions/:id/cancel Cancel session
GET /api/sessions User history
DELETE /api/sessions/:id Delete owned history
GET/POST /api/checklists Read/save checklists
PATCH/DELETE /api/checklists/:id Update/delete owned checklist
GET/POST /api/saved-services Read/save services
DELETE /api/saved-services/:id Remove saved service

All user-owned data routes require authentication and ownership checks. The turn endpoint returns localized spoken text, read-only display data, structured state and source links. Frontend handles recognition and synthesis; server does not receive raw audio. 9. Docker and repository architecture
HaqCheck/
frontend/
src/{components,pages,hooks,store,services,i18n,types}/
public/
Dockerfile
backend/
src/{routes,controllers,services,middleware,models,knowledge}/
Dockerfile
nginx/default.conf
docker-compose.yml
.env.example
.gitignore
README.md
techstack.md
tests/
Use Docker Compose services frontend (Vite build served by Nginx), backend (Node/Express), and mongo (MongoDB). Nginx serves the SPA and proxies /api to the backend; expose only the frontend on localhost:8080. Keep backend and database ports internal. Add MongoDB readiness checks and backend connection retry. Persist database and generated signing secret in named volumes. Create an unpredictable signing secret automatically on first startup; allow an explicit production override but never require one for judging. Local demo database runs on an isolated Compose network; production needs database authentication, TLS and appropriate operational security.

Reviewer startup target:
git clone <public-repository-url>
cd HaqCheck
docker compose up --build
Open http://localhost:8080, register, select a language and start a voice session. Initial builds require internet to pull images/dependencies. Include health checks, shutdown instructions (docker compose down) and troubleshooting in README. Do not require copying .env before startup. Commit package lockfiles and use npm ci; never commit secrets or node_modules. 10. Security and privacy
Hash passwords; use expiring JWT in HTTP-only, SameSite cookies, Secure on HTTPS. Use same-origin checks/CSRF protection for state-changing cookie-authenticated requests. Avoid tokens in localStorage. Rate-limit authentication and voice turn requests. Do not log passwords, raw speech transcripts or sensitive citizen data. Keep localStorage limited to non-sensitive preferences. Clearly state HaqCheck is independent civic guidance, not an official government service. Do not request Aadhaar numbers or document photos. 11. Development and quality tools
Tool Purpose
Git + GitHub Public repository and version control
Docker Desktop + WSL2 Local Windows container development
Docker Compose Reproducible multi-service startup
ESLint + Prettier Code quality and formatting
Vitest Engine and frontend unit tests
React Testing Library UI interaction tests
Supertest API and authentication tests

Use tested, mutually compatible versions and lock them. Do not add Redis, Kubernetes, microservices, paid hosting, external authentication or unnecessary dependencies for this MVP. 12. Definition of done

- [ ] Fresh clone starts with docker compose up --build without supplied secrets.
- [ ] Account registration/login/logout and protected routes work.
- [ ] Actual voice input, spoken output, follow-up and Cancel work in the demonstrated browser.
- [ ] English/Hindi/Gujarati support is tested and limitations documented honestly.
- [ ] Supported service information is verified, linked and dated.
- [ ] Readiness checklist, saving and history work across container restarts.
- [ ] No fake success states, fabricated information or unsupported services.
- [ ] Public repository, original code requirement, README, demo video and PDF pitch deck are ready.

13. Scope and verification note
    This is a proposed implementation contract, not a report of completed code or tests. It is based on the retrieved HaqCheck Product Description & UI/UX Design Brief and previously supplied hackathon constraints. The original official Wispr Flow starter skeleton was not available for direct inspection. Its exact folder layout, required entrypoint, port, voice integration rules and any additional submission requirements must be checked before restructuring the starter repository. If the official skeleton conflicts with the proposed layout or startup details, preserve its mandatory conventions. The deterministic engine and browser speech approach are chosen for zero budget and limited development time; verify that the official rules permit them.
