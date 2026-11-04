<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/8f9fdb8f-9e89-4f6d-afe3-a63269a02ae1

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
4. Run the tests (no key needed):
   `npm test`

## How estimates work

The browser never sees the Gemini key. The note editor sends each line to `POST /api/estimate`, and the server calls Gemini:

- `server/estimate.ts` holds the prompt and the checks on the model's answer.
- `api/estimate.ts` serves it on Vercel. Set `GEMINI_API_KEY` in the Vercel project's environment variables.
- `npm run dev` serves the same endpoint locally, reading the key from `.env.local`.

The AI Studio preview runs only the browser side, so estimates there come back empty. Run the app with `npm run dev`, or deploy it, to get estimates.
