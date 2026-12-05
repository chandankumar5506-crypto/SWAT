# LearnMate AI

**Teach, Don't Tell.**  
An interactive, Socratic AI learning companion built for the **PW Prompt War Hackathon** that guides students to discover how **Binary Search** works instead of handing out direct answers.

---

## 1. Project Overview

LearnMate AI pairs a cinematic dark editorial experience with a strict server-authoritative Socratic tutoring engine. Rather than acting like a generic chat wrapper that gives away solutions, the platform evaluates student reasoning across multi-step traces, identifies conceptual misconceptions, asks at most one neutral clarifying question, delivers progressive hints, and assesses conceptual mastery.

### Problem Statement & Solution

- **Problem**: Standard AI chatbots spoil algorithmic thinking by immediately outputting final answers, skipping prerequisite concepts like zero-based indexing and boundary updates.
- **Solution**: LearnMate AI enforces an application-managed 3-turn tutoring state machine around the canonical Binary Search challenge:
  - **Sorted Array**: `[3, 8, 12, 17, 23, 31, 38, 42, 56]` (zero-based indices `0..8`)
  - **Target**: `31`
  - **Canonical Trace**: `low=0, high=8 -> mid=4 (23) -> low=5 -> mid=6 (38) -> high=5 -> mid=5 (31)` -> Final index `5`, `3` middle elements inspected.

---

## 2. System Architecture

```text
+-------------------------------------------------------------------+
| React 19 + Vite Frontend (src/)                                   |
|  - VideoIntro (full-screen atmospheric opening film + finale CTA)  |
|  - LandingPage (animated hero, marquee, scroll-linked narrative)  |
|  - ConceptDashboard (lazy chunk: Binary Search theory & example)  |
|  - PracticeStudio (lazy chunk: 3-turn tutor + Binary Search sim)  |
+----------------------------------+--------------------------------+
                                   | Same-origin JSON API (/api/*)
+----------------------------------v--------------------------------+
| Express Server & Security Middleware (server/app.ts, security.ts) |
|  - Security headers (CSP, nosniff, Referrer-Policy, COOP, HSTS)   |
|  - Restrictive origin-checked CORS & sliding-window rate limits   |
|  - Strict UUID, payload size (16KB), and malformed JSON guards    |
+----------------------------------+--------------------------------+
                                   |
+----------------------------------v--------------------------------+
| Server Tutoring State Machine (server/tutorEngine.ts)             |
|  - Per-run concurrency lock (prevents double-submit turn bypass)  |
|  - Max 3 turns, max 2 progressive hints (1 if clarified)          |
|  - Deterministic empty & prompt-injection pre-screens             |
|  - Spoiler sanitizer + strict AI JSON schema validation           |
|  - Gemini API (`gemini-4-hydrogen`) with AbortController timeout  |
+-------------------------------------------------------------------+
```

Shared canonical algorithm helpers (`computeMid`, `stepBinarySearch`, `runBinarySearchTrace`) live in `src/shared/binarySearchProblem.ts` so both frontend visualizers and backend tests rely on a single source of truth.

---

## 3. Mandatory Tutoring Rules Enforced by Backend

1. **Maximum 3 learner turns** per run (including empty, off-topic, and prompt-injection messages).
2. **Maximum 2 progressive hints** per run (Hint 1 guides initial `floor((low + high) / 2)` check; Hint 2 guides narrowing `low`/`high`).
3. **Maximum 1 neutral clarification question** (on brief/hesitant Turn 1 or Turn 2 responses before hints are spent); asking a clarification **reduces remaining hint allowance to 1**.
4. **Partial explanations count as incorrect** for progression until all 5 trace criteria are demonstrated.
5. **Turn 3 completion failure or `Show Solution`** reveals the worked reference trace, unlocks the step-by-step visualizer, and concludes the run.
6. **Understanding levels**: strictly `DEMONSTRATED UNDERSTANDING`, `DEVELOPING`, or `GETTING STARTED` with evidence-based explanation and one concrete next step.
7. **`Start New Run`** issues a fresh UUID session with reset turns, hints, clarification state, messages, assessment, and solution visibility.

---

## 4. Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), GSAP, Lenis, Lucide React
- **Backend**: Node.js 22, Express 4, `tsx`
- **AI Engine**: `@google/genai` (`gemini-4-hydrogen`) with structured JSON response schema and server-side evaluation
- **Testing**: Node built-in test runner (`node:test`) + `tsx` for TypeScript unit, integration, and E2E scenario verification

---

## 5. Local Setup & Environment Variables

### Prerequisites
- Node.js 20+ (tested on Node 22)
- A valid Gemini API key (`GEMINI_API_KEY`)

### Environment Variables

Create a `.env` file (or configure AI Studio Secrets) matching `.env.example`:

```env
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

- `GEMINI_API_KEY` *(required server-side)*: Never exposed to browser code or bundled by Vite (`VITE_` prefix is never used for secrets).
- `APP_URL` *(optional)*: Explicit origin added to the server's CORS allowlist when behind a custom domain or proxy.

### Installation & Running Locally

```bash
npm install
npm run dev
```

The Express server mounts Vite middlewares and listens on `http://localhost:3000`.

---

## 6. Testing & Verification Commands

```bash
# TypeScript static typecheck
npm run lint

# Automated unit, API integration, security, and all 6 E2E scenarios
npm test

# Production Vite bundle build
npm run build
```

---

## 7. Security Considerations

- **Server-Only Secrets**: Gemini SDK calls run strictly inside `server/tutorEngine.ts`.
- **Prompt Injection Defense**: Untrusted student text is stripped of control characters, escaped against `<student_input>` XML tag breakouts, screened against known override patterns, and validated via strict JSON schema (`validateAiResponse`) + output spoiler scrubbing (`sanitizePrematureSpoilers`).
- **HTTP & API Hardening**: `server/security.ts` and `server/app.ts` enforce CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, strict CORS origin matching, 16KB body limits, UUID path/body validation, sliding-window rate limiting (`429` + `Retry-After`), and per-run concurrency locks (`409 Conflict`).
- **Safe Error Handling**: Malformed JSON (`400`), oversized payloads (`413`), and unexpected server errors (`500`/`503`) return structured JSON without leaking stack traces. AI outages never consume a student turn.

---

## 8. Production Deployment

```bash
npm run build
NODE_ENV=production npm start
```

In production mode (`NODE_ENV=production`), `server.ts` serves the compiled `dist/` static assets with strict CSP (`script-src 'self'`) and conditional `Strict-Transport-Security` over HTTPS.

---

## 9. Known Limitations

- **In-Memory Session Store**: Tutoring runs are stored in an in-memory bounded `Map` (TTL 2 hours, max 1,000 active sessions). Server restarts clear active runs. For multi-instance horizontal scaling, swap the session map in `server/tutorEngine.ts` with Redis or a persistent database.
- **Single-Node Rate Limiter**: Sliding-window rate limiting is per process memory; distributed deployments should pair with an API gateway or shared Redis store.
- **Live AI Dependency**: Live grading relies on `GEMINI_API_KEY` and Google Gemini API availability; automated CI integration tests inject a deterministic mock `AiEvaluator` while live smoke tests exercise the real key when present.
