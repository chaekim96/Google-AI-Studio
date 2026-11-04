import { ItemCategory } from "../types";

// Estimates run on the server (api/estimate.ts), so the Gemini key never ships to the browser.
export const estimateLineItem = async (lineContent: string): Promise<{ estimate: string, durationMinutes: number, category: ItemCategory }> => {
  const empty = { estimate: "", durationMinutes: 0, category: 'Other' as ItemCategory };
  if (!lineContent || lineContent.trim().length < 2) {
    return empty;
  }

  try {
    const res = await fetch("/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: lineContent }),
    });
    if (!res.ok) return empty;
    const data = await res.json();
    return {
        estimate: data.estimate || "",
        durationMinutes: data.durationMinutes || 0,
        category: data.category || 'Other'
    };
  } catch (error) {
    console.error("Line estimation error:", error);
    return empty;
  }
};
