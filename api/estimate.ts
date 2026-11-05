// Vercel function: POST /api/estimate with {"text": "..."}. Set GEMINI_API_KEY in the project's environment variables.
import { estimateLine, EMPTY } from "../server/estimate";

export async function POST(request: Request): Promise<Response> {
  let text: unknown;
  try {
    text = (await request.json())?.text;
  } catch {
    return Response.json({ error: "Send JSON like {\"text\": \"call mom\"}" }, { status: 400 });
  }
  try {
    return Response.json(await estimateLine(text, process.env.GEMINI_API_KEY));
  } catch (error) {
    console.error("Estimation error:", error);
    return Response.json(EMPTY, { status: 502 });
  }
}
