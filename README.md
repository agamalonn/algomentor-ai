# AlgoMentor AI

An AI-powered coding interview coach. Practice original algorithm problems against an AI that behaves like a real FAANG-style interviewer: it asks you to explain your approach, escalates hints gradually, reviews your code for correctness/complexity/communication, and ends every session with a structured scorecard and adaptive recommendations.

**It is deliberately not a chatbot that hands out answers.** Hints cost points. Revealing the solution costs a lot of points. Just like real life.

## Features

**Interview experience**
- Split-screen live session: problem statement · Monaco code editor (Python/JavaScript) · AI interviewer chat
- The interviewer opens by asking for your approach before you code, probes with Socratic questions ("What happens on an empty array?", "Can you do better than O(n²)?"), and references your live editor contents
- Progressive 5-level hint ladder (nudge → technique family → strategy → pseudocode → full walkthrough), tracked per session
- "Analyze Code" returns a structured review: correctness, bugs, missing edge cases, time/space complexity, code quality, interview-communication feedback, next hint, and 0–100 sub-scores
- "Explain My Mistake" pinpoints the single most important flaw without rewriting your solution
- "Show Final Solution" exists but is visually de-emphasized and penalized
- Session timer, hint counter, code drafts persisted locally per session

**Coaching loop**
- End-of-session report: solved/not solved, final score, strengths, weaknesses, topics to review, code-quality & complexity feedback, and "what a FAANG interviewer would expect"
- Deterministic scoring owned by the app (45% correctness + 25% complexity + 30% communication, minus hint/solution penalties) — the AI supplies sub-scores, the formula is auditable
- Per-topic mastery tracked with an exponential moving average across sessions
- Adaptive recommendations: weak topics, unexplored topics, difficulty progression from recent scores, retry nudges

**App**
- Dashboard: totals, average score, score trend chart, topic mastery, recent sessions, recommended next problems
- Problem bank: 10 original problems across Arrays, Strings, HashMap, Two Pointers, Binary Search, DP, Graphs, Trees, Stack, Sliding Window — each with examples, constraints, starter code in both languages, and interviewer-only guidance (expected approach, common mistakes, follow-ups) that never ships to the browser
- Full session history with reports, settings (name, target role, preferred language), dark/light mode, responsive layout with loading/empty/error states

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 14 (App Router) + TypeScript (strict) |
| UI | Tailwind CSS + shadcn/ui + lucide-react |
| Editor | Monaco (`@monaco-editor/react`) |
| Auth + DB | Supabase (Postgres, RLS, cookie-based SSR auth) |
| AI | Vercel AI SDK v4 (`streamText`, `generateObject` + zod) with Anthropic Claude |
| Deploy | Vercel |

## Getting started

### 1. Clone & install

```bash
npm install
```

### 2. Create a Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the contents of [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql). This creates all tables, indexes, RLS policies, and the profile-creation trigger.
3. (Optional, recommended for local dev) In **Authentication → Providers → Email**, disable "Confirm email" so sign-ups work instantly without SMTP.

### 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (server-only — never expose) |
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) |
| `ANTHROPIC_MODEL` | optional, defaults to `claude-sonnet-4-5` |

### 4. Seed the problem bank

```bash
npm run seed          # upserts the 10 problems (safe to re-run)
npm run validate:problems   # sanity-checks the problem data
```

### 5. Run

```bash
npm run dev
```

Sign up at `http://localhost:3000/login`, pick a problem, and start your first mock interview.

## Deploying to Vercel

1. Push the repo to GitHub and import it in Vercel.
2. Add the same five environment variables in **Project → Settings → Environment Variables**.
3. Deploy. The AI routes (`/api/chat`, `/api/analyze-code`, `/api/end-session`) declare `maxDuration = 60`; on the Hobby plan that's within limits for streaming.
4. In Supabase **Authentication → URL Configuration**, set your Vercel URL as the Site URL so email confirmation links redirect correctly.

## Architecture notes

```
src/
├── app/
│   ├── (app)/               auth-gated shell: dashboard, problems, history, settings
│   ├── session/[id]/        immersive interview screen (outside the shell)
│   └── api/                 chat (streaming) · analyze-code · end-session
├── components/
│   ├── ui/                  shadcn/ui primitives
│   └── session/             problem panel, Monaco wrapper, chat, analysis card
└── lib/
    ├── ai/                  model client, prompt builders, zod schemas
    ├── supabase/            browser / server / admin clients + middleware
    ├── data/problems.ts     the original problem bank (source of truth for seeding)
    ├── scoring.ts           deterministic final-score + mastery EMA
    └── recommendations.ts   adaptive next-problem ranking
```

Decisions worth knowing:

- **Spoiler isolation.** `expected_approach`, expected complexities, and `common_mistakes` are stripped server-side before the problem reaches the browser. Only the AI routes (server) ever see them.
- **Auth vs. writes.** Every AI route authenticates the caller and verifies session ownership with the cookie-scoped client, then performs writes with the service-role client — necessary because assistant messages are persisted inside the streaming `onFinish` callback, after the request's cookie context is gone.
- **Hint state is server-owned.** "Ask for a Hint" increments `sessions.hints_used` in the route, and the system prompt derives the escalation level from it; the client only mirrors the count.
- **Chat protocol.** The interviewer streams as plain text (`toTextStreamResponse`) and the client consumes it with a small reader — fewer moving parts than the data-stream protocol, and message persistence stays fully server-side.
- **Scoring is explainable.** The AI produces sub-scores; `lib/scoring.ts` owns the final formula and the mastery EMA so numbers are consistent across sessions.

## Database schema

Six tables (see the migration for full definitions and RLS policies): `profiles` (auto-created by trigger on sign-up), `problems`, `sessions` (status, hints_used, solution_revealed, final_score, report jsonb), `messages`, `submissions` (code + structured ai_feedback + sub-scores), and `user_progress` (one row per user × problem × topic with mastery/attempts/solved).

## Roadmap (Phase 3 ideas)

Code execution against test cases in a sandbox, topic mastery graph over time, strict interview-mode timer, voice interviews, and shareable/exportable session reports.

## License

MIT — problems and content are original to this project. No LeetCode content or branding is used.
