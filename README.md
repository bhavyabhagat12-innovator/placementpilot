# placementpilot

AI-powered placement prep for students: JD-gap analysis, resume keyword check, 7-day bridge sprint, mock technical panel and readiness score.

---

## Problem
Campus students routinely apply to placement drives without understanding why their resumes get filtered out before interviews. Generic prep advice wastes time on skills they already have instead of closing the specific gaps between their profile and a target Job Description (JD).

## Vertical
**Competition:** Campus & Industries | Build Smarter Ecosystems  
**Vertical:** Campus

## Solution
**PlacementPilot** is a **JD-Gap Simulator & Campus Readiness Cockpit** that turns any campus drive JD + student resume into an actionable, transparent action plan:
1. **Deterministic Skill Extraction & Matching:** Taxonomy-driven matching with alias normalization (e.g., `JS` → `JavaScript`, `k8s` → `Kubernetes`) and must-have vs. nice-to-have detection.
2. **ATS-Style Keyword Checker:** Highlights JD keywords hit and missed in the resume.
3. **Weekly Gap-Prioritised Prep Plan:** Checkable DSA, Aptitude, and Project tasks persisted in browser `localStorage`.
4. **7-Day Bridge Sprint (Gemini REST API):** One focused micro-project idea, 7-day execution checklist, and 3 resume bullet rewrites targeting the top missing skill.
5. **Mock Technical Panelist (Gemini REST API):** Exactly 3 interview questions grounded strictly in resume-vs-JD gaps, scored on Clarity (`0–10`) and Depth (`0–10`) with actionable feedback.
6. **Transparent Readiness Score:** Weighted formula (`JD Match 40% + DSA 20% + Aptitude 15% + Projects 15% + Mock 10%`) with a live breakdown gauge.
7. **2-Minute Demo Mode:** One-click **Load demo data** button with a sample JD and weak resume.

## Approach
- **Deterministic Core First:** Skill extraction, ATS keyword checks, weekly planning, and readiness scoring are pure TypeScript functions in `src/lib/`—fast, reproducible, and 100% testable without LLM calls.
- **Bounded AI Usage:** The LLM is used *only* for the 7-day bridge sprint, 3 gap-based interview questions, and answer scoring. Every LLM output is validated with Zod and falls back to clearly labelled deterministic templates on missing API key, timeout, quota limit, or invalid JSON.
- **Zero Accounts / Zero Database:** All student data and prep progress stay in browser `localStorage`.

## Tech Stack
- **Framework:** Next.js (App Router), TypeScript, React
- **Styling:** Tailwind CSS (light & dark mode, mobile-first responsive)
- **Validation:** Zod
- **Testing:** Vitest
- **AI Integration:** Plain `fetch` to the Google Gemini REST API (server-side only; no extra SDK)

## Assumptions
- **Default Gemini Model:** `GEMINI_MODEL` defaults to `gemini-2.5-flash` if unset.
- **Must-Have vs. Nice-to-Have Detection:** Skills under headings/lines containing `"nice to have"`, `"preferred"`, `"bonus"`, `"good to have"`, or `"optional"` are classified as nice-to-have; all other JD skills are treated as must-have (with must-have taking precedence if a skill appears in both).
- **Readiness Weights:** Must-have JD skills are weighted `2x` vs. nice-to-have `1x` inside the JD Match % component.
- **In-Memory Rate Limiting & Caching:** Per-IP rate limiting, the daily global LLM call cap, and the SHA-256 response cache use in-memory stores suitable for single-instance/serverless warm containers without external Redis.

## Security Measures
- **Server-Only Secrets:** `GEMINI_API_KEY` is read strictly inside server-side API routes (`/api/sprint-interview`, `/api/score-answer`) and never exposed to the browser.
- **Strict Zod Input Caps:** `jdText <= 4000` chars, `resumeText <= 6000` chars, `answer <= 1500` chars, returning `400` on invalid payloads.
- **PII Redaction:** Emails and phone numbers are redacted (`[EMAIL_REDACTED]`, `[PHONE_REDACTED]`) before any text is sent to Gemini.
- **Prompt-Injection Defence:** Untrusted inputs are stripped of delimiter tags, wrapped in `<UNTRUSTED_...>` boundaries, and the model is instructed to treat them strictly as data.
- **Rate Limiting & Daily Cap:** Sliding-window per-IP rate limit (20 requests / 10 min) + configurable `DAILY_LLM_CALL_CAP` (default `200`), returning `429` when exceeded.
- **HTTP Security Headers & Safe Rendering:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` configured in `next.config.ts`. `dangerouslySetInnerHTML` is never used.

## Token-Efficiency Measures
- **Single Combined Call:** `/api/sprint-interview` generates the 7-day sprint *and* all 3 mock interview questions in one Gemini request.
- **Compact Summaries Only:** Prompts send only extracted gap lists and a trimmed, redacted resume summary (~480 chars) instead of raw full text.
- **Output Token Caps & Compact JSON:** `maxOutputTokens` is capped (`750` for sprint+interview, `260` for answer scoring) with `responseMimeType: "application/json"`.
- **Hash Caching:** Results are cached by SHA-256 hash of `(targetRole + jdText + resumeText)` so repeat clicks cost zero tokens.

## Getting Started & Testing

### Prerequisites
- Node.js 20+ and npm

### Local Setup
```bash
npm install
cp .env.example .env.local
# Add your GEMINI_API_KEY in .env.local (optional: app runs in template fallback mode without it)
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) and click **Load demo data**.

### Running Tests
```bash
npm test
```
Tests cover skill alias extraction, special characters (`C++`, `Node.js`, `CI/CD`), edge cases (empty/huge/no-skill inputs), PII redaction, prompt-injection delimiters, rate limiting, readiness math, weekly planner, and mocked LLM + fallback API routes.

### Production Build Check
```bash
npm run build
```

## Responsible AI Note
PlacementPilot never uses an LLM to auto-reject a student. Skill matching and readiness scores are 100% deterministic and inspectable, PII is redacted before external AI calls, and students retain full ownership of their data in local browser storage.

## Deploying to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (Framework Preset: **Next.js**).
3. Configure Environment Variables in Vercel Project Settings:
   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `GEMINI_MODEL`: `gemini-2.5-flash` (optional)
   - `DAILY_LLM_CALL_CAP`: `200` (optional)
4. Click **Deploy**.
