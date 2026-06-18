import type { Part } from "@google/genai";
import { ANALYSIS_MODEL, generateText } from "../lib/gemini.js";
import { COMMS_ANALYST_PROMPT } from "../prompts/index.js";
import type { Agent } from "./base.js";

export interface CommsAnalystInput {
  commsPart: Part;
}

export const commsAnalyst: Agent<CommsAnalystInput, string> = {
  name: "comms-analyst",
  label: "Analyzing internal communications",

  async run({ commsPart }) {
    return generateText({
      systemInstruction: COMMS_ANALYST_PROMPT,
      parts: [
        commsPart,
        { text: "Extract operational context from these internal communications." },
      ],
      model: ANALYSIS_MODEL,
    });
  },
};
