import type { Part } from "@google/genai";
import { ANALYSIS_MODEL, generateText } from "../lib/gemini.js";
import { BRIEF_ANALYST_PROMPT } from "../prompts/index.js";
import type { Agent } from "./base.js";

export interface BriefAnalystInput {
  briefPart: Part;
}

export const briefAnalyst: Agent<BriefAnalystInput, string> = {
  name: "brief-analyst",
  label: "Analyzing marketing brief",

  async run({ briefPart }) {
    return generateText({
      systemInstruction: BRIEF_ANALYST_PROMPT,
      parts: [
        briefPart,
        { text: "Extract strategic intelligence from this marketing brief." },
      ],
      model: ANALYSIS_MODEL,
    });
  },
};
