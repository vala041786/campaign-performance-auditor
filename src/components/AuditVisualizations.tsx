import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BarChartSpec, ChartSpec, HeatmapChartSpec, LineChartSpec } from "../types/charts";

function LineChartPanel({ chart }: { chart: LineChartSpec }) {
  const targetValues = chart.targets.map((target) => target.value);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={chart.data} margin={{ top: 12, right: 20, left: 4, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} />
        <YAxis
          tick={{ fontSize: 11, fill: "#475569" }}
          axisLine={{ stroke: "#cbd5e1" }}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          formatter={(value: number) => [`$${Number(value).toFixed(2)}`, "CPA"]}
          contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: "#e2e8f0" }}
        />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        {targetValues.map((value, index) => (
          <ReferenceLine
            key={`target-${index}`}
            y={value}
            stroke="#64748b"
            strokeDasharray="8 4"
            strokeWidth={1.5}
          />
        ))}
        {chart.series.map((series) => (
          <Line
            key={series.key}
            type="monotone"
            dataKey={series.key}
            name={series.label}
            stroke={series.color}
            strokeWidth={3}
            dot={{ r: 5, strokeWidth: 2, fill: "#fff" }}
            activeDot={{ r: 7 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

function BarChartPanel({ chart }: { chart: BarChartSpec }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chart.data} margin={{ top: 12, right: 20, left: 4, bottom: 8 }} barGap={8}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="channel" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} />
        <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickFormatter={(v) => `$${v}`} />
        <Tooltip
          formatter={(value: number, name: string) => {
            if (name === "Avg CPA" || name === "Target CPA") return [`$${value.toFixed(2)}`, name];
            return [value, name];
          }}
          contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: "#e2e8f0" }}
        />
        <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        <Bar dataKey="avgCpa" name="Avg CPA" radius={[6, 6, 0, 0]}>
          {chart.data.map((entry) => (
            <Cell
              key={entry.channel}
              fill={entry.avgCpa > entry.targetCpa ? "#dc2626" : "#059669"}
            />
          ))}
        </Bar>
        <Bar dataKey="targetCpa" name="Target CPA" fill="#94a3b8" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Continuous green → yellow → red scale for CPA gap vs target. */
function heatmapCellStyle(gapPercent: number): { backgroundColor: string; color: string } {
  if (gapPercent <= 0) {
    const intensity = Math.min(Math.abs(gapPercent), 40) / 40;
    return {
      backgroundColor: `rgb(${Math.round(220 - intensity * 80)}, ${Math.round(252 - intensity * 40)}, ${Math.round(231 - intensity * 60)})`,
      color: gapPercent < -15 ? "#fff" : "#14532d",
    };
  }

  const t = Math.min(gapPercent, 150) / 150;
  const r = Math.round(254 - t * 20);
  const g = Math.round(240 - t * 180);
  const b = Math.round(138 - t * 100);
  return {
    backgroundColor: `rgb(${r}, ${g}, ${b})`,
    color: gapPercent > 50 ? "#fff" : "#7f1d1d",
  };
}

function HeatmapPanel({ chart }: { chart: HeatmapChartSpec }) {
  const cellMap = new Map(chart.cells.map((cell) => [`${cell.channel}|${cell.date}`, cell]));
  const maxGap = Math.max(...chart.cells.map((c) => c.gapPercent), 1);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-4">
        <div
          className="grid gap-1 min-w-[560px]"
          style={{ gridTemplateColumns: `120px repeat(${chart.dates.length}, minmax(72px, 1fr))` }}
        >
          <div className="rounded-md bg-slate-900 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white">
            Channel
          </div>
          {chart.dates.map((date) => (
            <div
              key={date}
              className="rounded-md bg-slate-800 px-2 py-2 text-center text-[10px] font-bold uppercase tracking-wide text-white"
            >
              {date}
            </div>
          ))}

          {chart.channels.map((channel) => (
            <React.Fragment key={channel}>
              <div className="flex items-center rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-800">
                {channel}
              </div>
              {chart.dates.map((date) => {
                const cell = cellMap.get(`${channel}|${date}`);
                const gap = cell?.gapPercent ?? 0;
                const style = heatmapCellStyle(gap);
                return (
                  <div
                    key={`${channel}-${date}`}
                    className="flex min-h-[72px] flex-col items-center justify-center rounded-md border border-white/60 px-1 py-2 text-center shadow-sm transition-transform hover:scale-[1.02]"
                    style={style}
                    title={
                      cell
                        ? `${channel} · ${date}: CPA $${cell.cpa} (target $${cell.targetCpa}, gap ${gap > 0 ? "+" : ""}${gap}%)`
                        : undefined
                    }
                  >
                    {cell ? (
                      <>
                        <span className="text-lg font-black leading-none">${cell.cpa}</span>
                        <span className="mt-1 text-[10px] font-semibold opacity-90">
                          {gap > 0 ? "+" : ""}
                          {gap}%
                        </span>
                      </>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg bg-slate-50 border border-slate-200 px-4 py-3">
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">CPA gap vs brief target</p>
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <span className="text-[10px] text-emerald-700 font-medium shrink-0">Under</span>
          <div
            className="h-4 flex-1 rounded-full border border-slate-200"
            style={{
              background: "linear-gradient(to right, #059669, #fef08a, #f97316, #dc2626)",
            }}
          />
          <span className="text-[10px] text-red-700 font-medium shrink-0">+{Math.round(maxGap)}%</span>
        </div>
      </div>
    </div>
  );
}

function ChartCard({ chart }: { chart: ChartSpec }) {
  const typeLabel =
    chart.type === "line" ? "Line Chart" : chart.type === "bar" ? "Bar Chart" : "Heatmap";

  return (
    <article className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <header className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
            {typeLabel}
          </span>
        </div>
        <h4 className="text-base font-bold text-slate-900">{chart.title}</h4>
        <p className="text-xs text-slate-500 mt-1">{chart.description}</p>
      </header>
      <div className="p-4">
        {chart.type === "line" && <LineChartPanel chart={chart} />}
        {chart.type === "bar" && <BarChartPanel chart={chart} />}
        {chart.type === "heatmap" && <HeatmapPanel chart={chart} />}
      </div>
    </article>
  );
}

export function AuditVisualizations({ charts }: { charts: ChartSpec[] }) {
  if (charts.length === 0) return null;

  return (
    <section className="mb-8">
      <header className="mb-5 pb-4 border-b-2 border-slate-900">
        <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-1">
          Data Visualizations
        </p>
        <h3 className="text-lg font-bold text-slate-900">Executive Dashboard</h3>
        <p className="text-sm text-slate-500 mt-1">
          Interactive charts built from your performance CSV — scroll down for the written audit.
        </p>
      </header>
      <div className={`grid gap-5 ${charts.length > 1 ? "lg:grid-cols-2" : "grid-cols-1"}`}>
        {charts.map((chart) => (
          <div key={chart.id} className={chart.type === "heatmap" ? "lg:col-span-2" : ""}>
            <ChartCard chart={chart} />
          </div>
        ))}
      </div>
    </section>
  );
}
