
import { GoogleGenAI, Type } from "@google/genai";
import { EstimationResult, ItemCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// For full text analysis (optional legacy use or summary)
export const estimateTaskDuration = async (taskDescription: string): Promise<EstimationResult> => {
  if (!taskDescription || taskDescription.trim().length < 3) {
    return { estimate: "N/A", durationMinutes: 0, reasoning: "Provide more detail." };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this note and estimate the time required to complete the task/action described: "${taskDescription}". Return a numeric value in minutes and a human readable string.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimate: {
              type: Type.STRING,
              description: "Human readable duration (e.g., '15m', '2h'). Keep it very short.",
            },
            durationMinutes: {
              type: Type.INTEGER,
              description: "The estimated duration converted to total minutes.",
            },
            reasoning: {
              type: Type.STRING,
              description: "Brief explanation.",
            },
          },
          required: ["estimate", "durationMinutes", "reasoning"],
        },
      },
    });

    return JSON.parse(response.text || '{}') as EstimationResult;
  } catch (error) {
    console.error("Estimation error:", error);
    return { estimate: "", durationMinutes: 0, reasoning: "" };
  }
};

// For individual line items
export const estimateLineItem = async (lineContent: string): Promise<{ estimate: string, durationMinutes: number, category: ItemCategory }> => {
  if (!lineContent || lineContent.trim().length < 2) {
    return { estimate: "", durationMinutes: 0, category: 'Other' };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Estimate the duration and categorize this single task: "${lineContent}". 
      Categories: Academics, Work, Errands, Health, Personal, Other.
      Return JSON with 'estimate' (short string like '15m', '1h'), 'durationMinutes' (int), and 'category'. 
      If it's not a task, return 0 duration.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimate: { type: Type.STRING },
            durationMinutes: { type: Type.INTEGER },
            category: { 
              type: Type.STRING, 
              enum: ['Academics', 'Work', 'Errands', 'Health', 'Personal', 'Other'] 
            }
          },
          required: ["estimate", "durationMinutes", "category"],
        },
      },
    });

    const res = JSON.parse(response.text || '{}');
    return { 
        estimate: res.estimate || "", 
        durationMinutes: res.durationMinutes || 0,
        category: res.category || 'Other'
    };
  } catch (error) {
    console.error("Line estimation error:", error);
    return { estimate: "", durationMinutes: 0, category: 'Other' };
  }
};
