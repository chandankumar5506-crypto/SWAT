# LearnMate AI

**Learn Smarter. Think Deeper. Grow Faster.**

LearnMate AI is a full-stack Socratic AI learning companion built to help students discover how **Binary Search** works instead of handing them direct answers.

## Core Capabilities

- **Landing Overview & Student Dashboard**: Introduces the guided-discovery methodology alongside the Binary Search learning objectives and practice prompt.
- **Binary Search Concept Card**: Covers initial `low` and `high` bounds, middle index calculation (`floor((low + high) / 2)`), target comparisons, boundary updates (`low = mid + 1`, `high = mid - 1`), `O(log n)` time complexity, `O(1)` auxiliary space, and an interactive non-spoiling walkthrough example.
- **Interactive Socratic AI Tutor (`gemini-4-hydrogen`)**: Evaluates complete multi-step reasoning, detects misconceptions, asks at most 1 neutral clarifying question, and delivers up to 2 progressive hints.
- **Application-Enforced Run Rules**:
  - Maximum 3 learner turns per run (including empty, off-topic, and prompt-injection submissions).
  - Maximum 2 progressive hints (capped at Hint 1 if a neutral clarification was used in Turn 1).
  - Partially correct answers count as incorrect for flow purposes.
  - Turn 3 without a complete explanation or clicking **Show Solution** reveals the worked solution and ends the run.
  - **Start New Run** resets turns, hints, clarification state, conversation history, assessment, and solution reveal.
- **Visual Binary Search Simulator**: Displays array element cards (`[3, 8, 12, 17, 23, 31, 38, 42, 56]`, Target `31`), scratchpad pointers during active assessment, and an unlocked **Step-by-Step Visualize** playback after completion or solution reveal.
- **Understanding Assessment & Next Step**: Assigns `Demonstrated Understanding`, `Developing`, or `Getting Started` with a performance summary and one personalized next step.

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Backend**: Node.js + Express (`server.ts`, `server/tutorEngine.ts`)
- **AI**: `@google/genai` (`gemini-4-hydrogen`) with server-side structured JSON evaluation

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables (`.env`):
   ```env
   GEMINI_API_KEY="your_gemini_api_key"
   ```

3. Run in development mode (Express + Vite middleware on port 3000):
   ```bash
   npm run dev
   ```

4. Build and run in production:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```
