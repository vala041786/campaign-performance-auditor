export type ChartType = "line" | "bar" | "heatmap";

export interface LineChartSpec {
  id: string;
  type: "line";
  title: string;
  description: string;
  xKey: "date";
  series: Array<{ key: string; label: string; color: string }>;
  targets: Array<{ key: string; label: string; value: number }>;
  data: Array<Record<string, string | number>>;
}

export interface BarChartSpec {
  id: string;
  type: "bar";
  title: string;
  description: string;
  data: Array<{
    channel: string;
    avgCpa: number;
    targetCpa: number;
    spend: number;
    conversions: number;
  }>;
}

export interface HeatmapChartSpec {
  id: string;
  type: "heatmap";
  title: string;
  description: string;
  channels: string[];
  dates: string[];
  cells: Array<{
    channel: string;
    date: string;
    cpa: number;
    targetCpa: number;
    gapPercent: number;
  }>;
}

export type ChartSpec = LineChartSpec | BarChartSpec | HeatmapChartSpec;
