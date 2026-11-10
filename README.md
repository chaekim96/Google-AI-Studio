<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/readme/header-dark.png">
  <img src="brand/readme/header-light.png" alt="Timely: Turning a messy note into a realistic plan for the day.">
</picture>

**Not deployed yet.** Run it locally (below), or open the [AI Studio preview](https://ai.studio/apps/8f9fdb8f-9e89-4f6d-afe3-a63269a02ae1) (the preview has no estimates; see [How estimates work](#how-estimates-work)).

Timely is a note-taker that adds up your day. Write a to-do list, and Gemini gives each line a time estimate and a category, so the note shows how much time it really asks for.

## Screenshots

Both screenshots use sample notes. The estimates shown are illustrative, not live model output.

<p align="center"><img src="docs/screenshots/notes.jpg" alt="Timely on a laptop: a list of notes on the left, and one note on the right with six lines, each with a category tag and a time estimate, totaling 4h 5m (sample notes)"></p>

<p align="center"><img src="docs/screenshots/phone.jpg" width="390" alt="Timely on a phone: the Tasks list with search, each note showing its total time, such as 4h 5m and 1h 45m (sample notes)"></p>

## What it does

- **Estimates every line.** Each line gets a short estimate, the minutes, and one of six categories: Academics, Work, Errands, Health, Personal or Other.
- **Totals every note,** so a list shows the real time it needs.
- **Sorts and searches.** Sort lines by longest or shortest, and search across notes.
- **Keeps notes in your browser.** Notes save to local storage, with a migration so older notes keep working.

## Run it

You need Node.js and a Gemini API key.

```
npm install
echo "GEMINI_API_KEY=your-key" > .env.local
npm run dev          # http://localhost:3000
npm test             # 7 offline tests, no key needed
```

## How estimates work

The browser never sees the Gemini key. The note editor sends each line to `POST /api/estimate`, and the server calls Gemini:

- `server/estimate.ts` holds the prompt and the checks on the model's answer. The prompt's rules live in a system instruction, and the note's text is passed as data. Durations over 24 hours are rejected.
- `api/estimate.ts` serves it on Vercel. Set `GEMINI_API_KEY` in the Vercel project's environment variables.
- `npm run dev` serves the same endpoint locally, reading the key from `.env.local`.

The AI Studio preview runs only the browser side, so estimates there come back empty. Run the app with `npm run dev`, or deploy it, to get estimates.

## Product docs

- [docs/product-brief.md](docs/product-brief.md): the PRD, with each gate's result. Several fields are still marked TBD.
- [evals/estimate-line-item.json](evals/estimate-line-item.json): 25 test cases for the estimator, including empty, long, non-English and prompt-injection inputs.

## Known issues

- **Not deployed.** Next step is a Vercel deploy with the key stored on the server.
- **The 25 eval cases haven't run against the live model yet.** They need a Gemini key.
- **Dev only:** React StrictMode runs the app's start-up twice, which saves an empty list over saved notes before reading them. A production build (`npm run build && npm run preview`) isn't affected.

Timely came first. I later rebuilt the idea as [Tally](https://github.com/chaekim96/tally), with Claude and a server from the start.

---

<p align="center"><a href="https://chaekim.vercel.app"><img src="brand/readme/seal.svg" width="10" height="10" alt=""> <sub>A Chae Kim build</sub></a></p>
