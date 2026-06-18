import type { Part } from "@google/genai";
import { ANALYSIS_MODEL, generateText } from "../lib/gemini.js";
import { PERFORMANCE_ANALYST_PROMPT } from "../prompts/index.js";
import type { PerformanceMetricsSummary } from "../types/audit.js";
import type { Agent } from "./base.js";

export interface PerformanceAnalystInput {
  performancePart: Part;
  metrics: PerformanceMetricsSummary;
}

export const performanceAnalyst: Agent<PerformanceAnalystInput, string> = {
  name: "performance-analyst",
  label: "Analyzing performance data",

  async run({ performancePart, metrics }) {
    return generateText({
      systemInstruction: PERFORMANCE_ANALYST_PROMPT,
      parts: [
        performancePart,
        {
          text: `Pre-computed metrics summary:\n\`\`\`json\n${JSON.stringify(metrics, null, 2)}\n\`\`\`\n\nAnalyze the performance CSV using this summary as a starting point.`,
        },
      ],
      model: ANALYSIS_MODEL,
    });
  },
};
