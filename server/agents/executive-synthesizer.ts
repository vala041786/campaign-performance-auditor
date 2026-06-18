import { DEFAULT_MODEL, generateText } from "../lib/gemini.js";
import { EXECUTIVE_SYNTHESIZER_PROMPT } from "../prompts/index.js";
import type { ChartSpec } from "../types/charts.js";
import type { Agent } from "./base.js";

export interface SynthesizerInput {
  correlation: string;
  customPrompt?: string;
  visualizations?: ChartSpec[];
}

export const executiveSynthesizer: Agent<SynthesizerInput, string> = {
  name: "executive-synthesizer",
  label: "Synthesizing executive report",

  async run({ correlation, customPrompt, visualizations = [] }) {
    const vizSummary =
      visualizations.length > 0
        ? visualizations.map((chart) => `- ${chart.title} (${chart.type})`).join("\n")
        : "None";

    const parts = [
      {
        text: [
          "## Correlated Analysis",
          correlation,
          "",
          "## Executive Dashboard Charts (rendered separately in UI — do NOT recreate as ASCII art)",
          vizSummary,
          "",
          customPrompt
            ? `## Additional Custom Instructions\n${customPrompt}`
            : "",
          "",
          "Produce the final executive intelligence report. Keep it concise; charts carry the detailed numbers.",
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ];

    return generateText({
      systemInstruction: EXECUTIVE_SYNTHESIZER_PROMPT,
      parts,
      model: DEFAULT_MODEL,
    });
  },
};
