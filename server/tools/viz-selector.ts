import type { ChartType } from "../types/charts.js";

const LINE_PATTERNS =
  /\b(line chart|line graph|trend|timeline|over time|time series|spike|mid-april|mid april|april)\b/i;
const BAR_PATTERNS =
  /\b(bar chart|bar graph|compare|comparison|versus|vs\.|channel breakdown|by channel)\b/i;
const HEATMAP_PATTERNS =
  /\b(heatmap|heat map|heat-map|matrix|grid|intensity map)\b/i;

export function selectVisualizationTypes(customPrompt?: string): ChartType[] {
  const prompt = customPrompt?.trim() ?? "";
  const selected = new Set<ChartType>();

  if (LINE_PATTERNS.test(prompt)) selected.add("line");
  if (BAR_PATTERNS.test(prompt)) selected.add("bar");
  if (HEATMAP_PATTERNS.test(prompt)) selected.add("heatmap");

  if (/\b(spike|mid-april|mid april|breach|over target|gap)\b/i.test(prompt)) {
    selected.add("line");
    selected.add("heatmap");
  }

  if (/\b(channel|social|search|compare|versus|vs\.)\b/i.test(prompt)) {
    selected.add("bar");
  }

  if (selected.size === 0) {
    return ["line", "bar"];
  }

  return Array.from(selected);
}
