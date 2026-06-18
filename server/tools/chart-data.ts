import type { PerformanceMetricsSummary } from "../types/audit.js";
import type { BarChartSpec, ChartSpec, ChartType, HeatmapChartSpec, LineChartSpec } from "../types/charts.js";

interface PerformanceRow {
  date: string;
  channel: string;
  cpa: number;
  spend: number;
  conversions: number;
}

const SERIES_COLORS: Record<string, string> = {
  Social: "#ef4444",
  Search: "#3b82f6",
};

const DEFAULT_TARGETS: Record<string, number> = {
  Social: 100,
  Search: 35,
};

function parsePerformanceRows(csvText: string): PerformanceRow[] {
  const lines = csvText
    .trim()
    .split(/\r?\n/)
    .map((line) => line.replace(/^"|"$/g, ""));

  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  const rows: PerformanceRow[] = [];

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = values[index] ?? "";
    });

    rows.push({
      date: record.date ?? "",
      channel: record.channel ?? "",
      cpa: Number(record.cpa) || 0,
      spend: Number(record.spend) || 0,
      conversions: Number(record.conversions) || 0,
    });
  }

  return rows;
}

function extractTargetsFromBrief(briefAnalysis?: string): Record<string, number> {
  const targets = { ...DEFAULT_TARGETS };
  if (!briefAnalysis) return targets;

  const socialMatch = briefAnalysis.match(/Social[^$\n]*?(?:≤|<=|below|target)[^$\n]*?\$?\s*(\d+(?:\.\d+)?)/i);
  const searchMatch = briefAnalysis.match(/Search[^$\n]*?(?:≤|<=|below|target)[^$\n]*?\$?\s*(\d+(?:\.\d+)?)/i);

  if (socialMatch) targets.Social = Number(socialMatch[1]);
  if (searchMatch) targets.Search = Number(searchMatch[1]);

  return targets;
}

function formatDateLabel(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function buildLineChart(rows: PerformanceRow[], targets: Record<string, number>): LineChartSpec {
  const channels = [...new Set(rows.map((row) => row.channel))];
  const dates = [...new Set(rows.map((row) => row.date))].sort();
  const data = dates.map((date) => {
    const point: Record<string, string | number> = {
      date: formatDateLabel(date),
      rawDate: date,
    };
    for (const channel of channels) {
      const match = rows.find((row) => row.date === date && row.channel === channel);
      point[channel] = match?.cpa ?? 0;
    }
    return point;
  });

  return {
    id: "cpa-trend",
    type: "line",
    title: "CPA Trend by Channel",
    description: "Snapshot CPA over the campaign period with brief targets.",
    xKey: "date",
    series: channels.map((channel) => ({
      key: channel,
      label: channel,
      color: SERIES_COLORS[channel] ?? "#64748b",
    })),
    targets: channels
      .filter((channel) => targets[channel] != null)
      .map((channel) => ({
        key: `${channel}Target`,
        label: `${channel} Target ($${targets[channel]})`,
        value: targets[channel],
      })),
    data,
  };
}

function buildBarChart(
  metrics: PerformanceMetricsSummary,
  targets: Record<string, number>
): BarChartSpec {
  return {
    id: "channel-kpi",
    type: "bar",
    title: "Channel CPA vs Target",
    description: "Average CPA compared to brief targets with spend and conversion volume.",
    data: metrics.channelMetrics.map((metric) => ({
      channel: metric.channel,
      avgCpa: Math.round(metric.avgCpa * 100) / 100,
      targetCpa: targets[metric.channel] ?? 0,
      spend: metric.totalSpend,
      conversions: metric.totalConversions,
    })),
  };
}

function buildHeatmapChart(rows: PerformanceRow[], targets: Record<string, number>): HeatmapChartSpec {
  const channels = [...new Set(rows.map((row) => row.channel))];
  const dates = [...new Set(rows.map((row) => row.date))].sort();
  const cells = rows.map((row) => {
    const targetCpa = targets[row.channel] ?? 0;
    const gapPercent =
      targetCpa > 0 ? Math.round(((row.cpa - targetCpa) / targetCpa) * 100) : 0;
    return {
      channel: row.channel,
      date: formatDateLabel(row.date),
      cpa: Math.round(row.cpa * 100) / 100,
      targetCpa,
      gapPercent,
    };
  });

  return {
    id: "cpa-heatmap",
    type: "heatmap",
    title: "CPA Gap Heatmap",
    description: "Red = over target, green = on/under target. Intensity reflects gap vs brief CPA.",
    channels,
    dates: dates.map(formatDateLabel),
    cells,
  };
}

export function buildVisualizations(options: {
  csvText: string;
  metrics: PerformanceMetricsSummary;
  briefAnalysis?: string;
  types: ChartType[];
}): ChartSpec[] {
  const rows = parsePerformanceRows(options.csvText);
  if (rows.length === 0) return [];

  const targets = extractTargetsFromBrief(options.briefAnalysis);
  const charts: ChartSpec[] = [];

  for (const type of options.types) {
    if (type === "line") charts.push(buildLineChart(rows, targets));
    if (type === "bar") charts.push(buildBarChart(options.metrics, targets));
    if (type === "heatmap") charts.push(buildHeatmapChart(rows, targets));
  }

  return charts;
}
