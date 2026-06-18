import { DEFAULT_MODEL, generateText } from "../lib/gemini.js";
import { CORRELATION_AGENT_PROMPT } from "../prompts/index.js";
import type { Agent } from "./base.js";

export interface CorrelationInput {
  briefAnalysis: string;
  performanceAnalysis: string;
  commsAnalysis: string;
}

export const correlationAgent: Agent<CorrelationInput, string> = {
  name: "correlation-agent",
  label: "Correlating gaps with operational context",

  async run({ briefAnalysis, performanceAnalysis, commsAnalysis }) {
    return generateText({
      systemInstruction: CORRELATION_AGENT_PROMPT,
      parts: [
        {
          text: [
            "## Brief Analyst Output",
            briefAnalysis,
            "",
            "## Performance Analyst Output",
            performanceAnalysis,
            "",
            "## Comms Analyst Output",
            commsAnalysis,
            "",
            "Correlate these analyses. Link quantitative gaps to qualitative causes.",
          ].join("\n"),
        },
      ],
      model: DEFAULT_MODEL,
    });
  },
};
