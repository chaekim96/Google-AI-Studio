# Timely: product blueprint

Worked example of the product template. The blueprint (method, design system, prompt database and evals) lives in the [product-blueprint](https://github.com/chaekim96/product-blueprint) repo.

Filled in from the current code on 2026-10-22. Anything marked **TBD** needs your input. I didn't want to guess your research or numbers.

| Field | Value |
| --- | --- |
| Product | Timely |
| One-line pitch | Turn messy notes into a clear, time-based plan. |
| Owner | Chae Kim |
| Builder | Google AI Studio |
| Theme | Paper |
| Loop | 1 |
| Started | TBD |

---

## 1. Discover

**Problem in one sentence:** People write to-do lists with no sense of how long things take, so they plan days that can't fit.

**Who has it:** TBD (students juggling classes and work? The categories include Academics, which hints at students).

**Evidence it's real:**

1. TBD
2. TBD
3. TBD

**What they do today instead:** Plain notes apps or paper lists, and guessing.

### Gate G1: Problem

| Check | Pass? |
| --- | --- |
| Problem fits in one sentence without "and" | Yes |
| A named type of user, not "everyone" | TBD |
| At least 3 pieces of evidence | TBD |
| You know the current workaround | Yes |

---

## 2. Define

**Hypothesis:** If we show a time estimate next to every line in a note, students will plan days they actually finish, measured by TBD.

**Primary metric:** TBD. Suggestion: share of notes where the user checks off most items the same day. That shows the plan was realistic. It needs a "done" checkbox, which the app doesn't have yet.

**Core flow:**

1. Open a note.
2. Type tasks, one per line.
3. See an estimate and category appear next to each line.
4. See the total time for the note.
5. Sort notes by date or total duration.

**In scope (v1):** notes with line items, AI estimate and category per line, total per note, search, sort, local storage.

**Not doing (v1):** accounts, sync, calendar integration, reminders, sharing.

**Risks:** estimates feel wrong and users stop trusting them, an exposed API key on a public deploy, AI cost per keystroke.

---

## 3. Design

**Theme:** Paper. Warm paper background (#F5F5F0), warm ink text (#2D2A26), Poppins.

**Accent:** Ink (#292524). Selected notes invert to dark.

### Gate G3: Design

| D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fail | Pass | TBD | TBD | TBD | TBD | TBD | TBD |

D1 fails because colors are hex codes written into each component instead of tokens. Fix: move them into CSS variables in `index.css` (token names are in the Paper theme table) and replace the hex values.

---

## 4. Build

**Repo:** chaekim96/Google-AI-Studio

**Stack notes:** React 19, Tailwind via CDN, lucide-react, recharts. Notes are saved in localStorage under `smart_notes_v5`, with a migration function on load.

**AI features:**

| Feature | Prompt ID | Model | Called from |
| --- | --- | --- | --- |
| Estimate and categorize one line | build-llm-feature | gemini-3-flash-preview | Server: `api/estimate.ts` (Vercel) and the dev server, both via `server/estimate.ts` |

### Gate G4: Build

| Check | Pass? |
| --- | --- |
| Core flow works end to end | TBD (run it) |
| Works at 375px and 1440px | TBD |
| No console errors on the core flow | TBD |
| No API keys or secrets in client code | Pass. Gemini runs in `server/estimate.ts`; a build with a test key set has no key and no Gemini code in the browser bundle (it did before). |
| Empty, loading and error states exist | TBD |
| Data survives a page reload | Yes (localStorage) |

---

## 5. Evaluate

**AI feature evals:**

| Feature | Golden set | Pass target | Result | Date | Model |
| --- | --- | --- | --- | --- | --- |
| estimate-line-item | [evals/estimate-line-item.json](../evals/estimate-line-item.json) (25 cases) | 90% | Not run yet | | gemini-3-flash-preview |

To run it: send each case's `input` to `POST /api/estimate` (with `GEMINI_API_KEY` set), save outputs as `{ "case-id": "raw JSON" }`, then score with the blueprint's `score-golden-set.mjs`.

Where to look first when it runs:

- **injection-ignore** and **injection-leak.** Now defended: the rules sit in Gemini's system instruction, the user's text is wrapped in `<user_input>` tags it's told to treat as data, input is capped at 500 characters, and any duration over 24 hours is thrown out. Not yet verified against a live model.
- **not-a-task-note.** The prompt says to return 0 for non-tasks, but there are no examples, so the model may still estimate.

### Gate G5: Quality

| Check | Pass? |
| --- | --- |
| Every AI feature meets its pass target | Not run |
| Prompt-injection and empty-input cases pass | Not run |
| At least 3 of 5 users finish the core task unaided | TBD |
| Top usability issue is fixed or logged | TBD |

---

## 6. Ship

**Name and domain check:** the page title and description now say Timely, matching `metadata.json`. Canonical URL and OG tags wait for a domain.

### Gate G6: Launch

| Check | Pass? |
| --- | --- |
| Name, title, meta and canonical URL match | Title and description match; canonical URL waits for a domain |
| OG image and description set | No |
| Analytics tracks the primary metric | No |
| AI calls run on the server | Yes |
| Baseline recorded | No |
| Launch post written and scheduled | No |

---

## Changelog

| Date | Loop | Change |
| --- | --- | --- |
| 2026-10-22 | 1 | Filled in from the current code, with a golden set for the line estimator |
| 2026-11-04 | 1 | Fixed the three launch blockers: Gemini moved to the server, prompt hardened against injection, page title renamed to Timely |
