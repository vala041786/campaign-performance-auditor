import { GoogleGenAI, type Part } from "@google/genai";

const DEFAULT_MODEL = "gemini-2.5-pro";
const ANALYSIS_MODEL = "gemini-2.5-flash";

export const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GenerateOptions {
  systemInstruction: string;
  parts: Part[];
  model?: string;
  temperature?: number;
}

export async function generateText({
  systemInstruction,
  parts,
  model = DEFAULT_MODEL,
  temperature = 0.2,
}: GenerateOptions): Promise<string> {
  const response = await ai.models.generateContent({
    model,
    contents: parts,
    config: {
      systemInstruction,
      temperature,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return text;
}

export { DEFAULT_MODEL, ANALYSIS_MODEL };
