import type { PerformanceMetricsSummary } from "../types/audit.js";

interface CsvRow {
  date: string;
  campaign_name: string;
  channel: string;
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  cpa: number;
}

export function analyzePerformanceCsv(csvText: string): PerformanceMetricsSummary {
  const rows = parseCsv(csvText);

  if (rows.length === 0) {
    return {
      rowCount: 0,
      channels: [],
      dateRange: { start: "", end: "" },
      channelMetrics: [],
      anomalies: ["No performance data rows found in CSV"],
    };
  }

  const dates = rows.map((r) => r.date).sort();
  const channels = [...new Set(rows.map((r) => r.channel))];

  const channelMetrics = channels.map((channel) => {
    const channelRows = rows.filter((r) => r.channel === channel);
    const sorted = [...channelRows].sort((a, b) => a.date.localeCompare(b.date));

    const totalSpend = channelRows.reduce((sum, r) => sum + r.spend, 0);
    const totalConversions = channelRows.reduce((sum, r) => sum + r.conversions, 0);
    const avgCpa = totalConversions > 0 ? totalSpend / totalConversions : 0;

    const firstCpa = sorted[0]?.cpa ?? 0;
    const lastCpa = sorted[sorted.length - 1]?.cpa ?? 0;
    const cpaChangePercent =
      firstCpa > 0 ? ((lastCpa - firstCpa) / firstCpa) * 100 : 0;

    let cpaTrend: "improving" | "worsening" | "stable" = "stable";
    if (cpaChangePercent > 10) cpaTrend = "worsening";
    else if (cpaChangePercent < -10) cpaTrend = "improving";

    return {
      channel,
      totalSpend,
      totalConversions,
      avgCpa,
      cpaTrend,
      cpaChangePercent: Math.round(cpaChangePercent * 100) / 100,
    };
  });

  const anomalies: string[] = [];
  for (const metric of channelMetrics) {
    if (metric.cpaTrend === "worsening" && Math.abs(metric.cpaChangePercent) >= 25) {
      anomalies.push(
        `${metric.channel} CPA worsened ${metric.cpaChangePercent}% over the period (avg CPA: $${metric.avgCpa.toFixed(2)})`
      );
    }
    if (metric.totalConversions === 0) {
      anomalies.push(`${metric.channel} recorded zero conversions`);
    }
  }

  return {
    rowCount: rows.length,
    channels,
    dateRange: { start: dates[0], end: dates[dates.length - 1] },
    channelMetrics,
    anomalies,
  };
}

function parseCsv(csvText: string): CsvRow[] {
  const lines = csvText
    .trim()
    .split(/\r?\n/)
    .map((line) => line.replace(/^"|"$/g, ""));

  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  const rows: CsvRow[] = [];

  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = values[index] ?? "";
    });

    rows.push({
      date: record.date ?? "",
      campaign_name: record.campaign_name ?? "",
      channel: record.channel ?? "",
      impressions: Number(record.impressions) || 0,
      clicks: Number(record.clicks) || 0,
      conversions: Number(record.conversions) || 0,
      spend: Number(record.spend) || 0,
      cpa: Number(record.cpa) || 0,
    });
  }

  return rows;
}
