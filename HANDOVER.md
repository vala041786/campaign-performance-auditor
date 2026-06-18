# Campaign Performance Auditor — Handover Document

**Project:** Campaign Performance Auditor (Elite AI CMO)  
**Purpose:** Multi-agent audit pipeline that ingests a marketing brief (PDF), performance CSV, and internal comms (TXT), then produces an executive report with interactive charts.  
**Stack:** React 19, Express, TypeScript, Google Gemini API (`@google/genai`), Recharts, Tailwind CSS  
**Local URL:** `http://localhost:3000`  
**AI Studio:** https://ai.studio/apps/65e3b6c4-bbb9-4917-a5ce-2860a5081bfe

---

## 1. What This App Does

The app simulates a **CMO-level campaign performance audit**. A user uploads three files and optionally adds custom instructions. The backend runs a **6-step agent pipeline** that:

1. Pre-processes performance metrics from CSV (deterministic)
2. Analyzes the marketing brief PDF (Gemini)
3. Analyzes performance data (Gemini + pre-computed metrics)
4. Analyzes internal communications (Gemini)
5. Correlates gaps between goals, metrics, and team feedback (Gemini)
6. Synthesizes a concise executive report (Gemini)

The response includes:

- **Executive Dashboard** — line, bar, and/or heatmap charts (built from CSV data, not LLM-generated)
- **Written Audit** — card-style sections: Executive Summary, Key Findings, Performance Scorecard, Recommended Actions

---

## 2. Architecture Overview

```
┌─────────────┐     POST /api/audit      ┌──────────────────────────────────┐
│  React UI   │ ───────────────────────► │  Express (server.ts)             │
│  (App.tsx)  │ ◄── JSON: report,        │  multer upload → workflow        │
│             │     visualizations,       └──────────────────────────────────┘
│             │     workflow steps                    │
└─────────────┘                                       ▼
                                            runAuditWorkflow()
                                                      │
                    ┌─────────────────────────────────┼─────────────────────────────┐
                    │                                 │                             │
                    ▼                                 ▼                             ▼
           csv-analyzer                      3 parallel agents              correlation-agent
           chart-data                        (brief, performance, comms)    executive-synthesizer
           viz-selector                      Gemini 2.5 Flash                 Gemini 2.5 Pro
```

### Tech split

| Layer | Location | Notes |
|-------|----------|-------|
| Frontend | `src/` | Upload UI, pipeline status, charts, formatted report |
| Backend | `server/` | Agents, prompts, CSV tools, chart specs |
| Entry | `server.ts` | Express + Vite dev middleware |
| Sample data | Root + `scripts/` | PDF/CSV/TXT fixtures + Python generator |

---

## 3. Agent Pipeline

| Step | Agent | Model | Input | Output |
|------|-------|-------|-------|--------|
| 1 | `metrics-processor` | — (code) | Performance CSV | `PerformanceMetricsSummary` |
| 2 | `brief-analyst` | `gemini-2.5-flash` | Marketing brief PDF | Strategic goals, KPIs |
| 3 | `performance-analyst` | `gemini-2.5-flash` | CSV + metrics summary | Quantitative analysis |
| 4 | `comms-analyst` | `gemini-2.5-flash` | Internal emails TXT | Operational context |
| 5 | `correlation-agent` | `gemini-2.5-flash` | All three analyses | Goal vs reality, causal links |
| 6 | `executive-synthesizer` | `gemini-2.5-pro` | Correlation + custom prompt | Final markdown report |

Prompts live in `server/prompts/index.ts`. Agent definitions in `server/agents/`. Orchestration in `server/orchestration/workflow.ts`.

---

## 4. Visualizations

Charts are **deterministic** — built from the uploaded CSV in `server/tools/chart-data.ts`. Chart types are selected from keywords in the user's **Custom Instructions** via `server/tools/viz-selector.ts`.

| Chart | ID | Data shown |
|-------|-----|------------|
| **Line** | `cpa-trend` | CPA by channel over snapshot dates |
| **Bar** | `channel-kpi` | Avg CPA vs brief target per channel |
| **Heatmap** | `cpa-heatmap` | CPA gap % by channel × date (color grid) |

Brief CPA targets are parsed from the brief analyst output when possible; defaults are Social ≤ $100, Search ≤ $35.

### Keyword → chart mapping

| Keywords in custom prompt | Charts added |
|---------------------------|------------|
| `line chart`, `trend`, `spike`, `mid-april`, `april` | Line |
| `bar chart`, `compare`, `versus`, `vs`, `channel` | Bar |
| `heatmap`, `matrix`, `grid` | Heatmap |
| `spike`, `gap`, `breach`, `over target` | Line + Heatmap |
| *(no chart keywords)* | Line + Bar (default) |

Frontend rendering: `src/components/AuditVisualizations.tsx` (Recharts + custom heatmap grid).

---

## 5. Written Report Format

The executive synthesizer produces markdown parsed into styled sections by `src/components/ExecutiveReport.tsx`:

| Section heading (from LLM) | UI label |
|-----------------------------|----------|
| `## Executive Summary (BLUF)` | Executive Summary |
| `## Key Findings` | Key Findings |
| `## Performance Scorecard` | Performance Scorecard (Gap column color-coded) |
| `## Recommended Actions` | Recommended Actions |

Target length: **under 280 words**. Charts are shown above the text; the LLM is instructed not to duplicate chart data or call the scorecard table a "heatmap".

---

## 6. Setup & Run

### Prerequisites

- Node.js 18+
- Python 3 + `reportlab` (only for regenerating sample files)
- Google Gemini API key

### Environment

Create `.env` in the project root:

```env
GEMINI_API_KEY=your_key_here
```

Do not commit real API keys to version control.

### Install & start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Production build

```bash
npm run build
npm start
```

### Type check

```bash
npm run lint
```

---

## 7. Sample Data Files

Coherent Q2 2026 demo story (NovaPulse SaaS campaign):

| File | Format | Role |
|------|--------|------|
| `marketing_brief.pdf` | PDF | Campaign objectives, KPIs, channel strategy |
| `q2_performance_data.csv` | CSV | Snapshot metrics — Social CPA worsens, Search stable |
| `internal_emails.txt` | TXT | Creative pivot, mobile bug, competitor bidding |

**Regenerate sample files:**

```bash
pip3 install reportlab
python3 scripts/generate_sample_data.py
```

### CSV schema

```csv
date,campaign_name,channel,impressions,clicks,conversions,spend,cpa
```

### Upload requirements

| Field | Accept | Notes |
|-------|--------|-------|
| `brief` | PDF | Must be a valid PDF (`%PDF-` header). Plain text renamed as `.pdf` will fail with Gemini error *"The document has no pages."* |
| `performance` | CSV | Parsed by `server/tools/csv-analyzer.ts` |
| `comms` | TXT | UTF-8 text |

---

## 8. API

### `POST /api/audit`

**Content-Type:** `multipart/form-data`

| Field | Required | Description |
|-------|----------|-------------|
| `brief` | Yes | Marketing brief PDF |
| `performance` | Yes | Performance CSV |
| `comms` | Yes | Internal communications TXT |
| `customPrompt` | No | User instructions (focus area + chart preferences) |

**Response:**

```json
{
  "result": "## Executive Summary (BLUF)\n...",
  "visualizations": [{ "id": "cpa-trend", "type": "line", ... }],
  "workflow": {
    "auditId": "AUDIT-...",
    "steps": [{ "agent": "brief-analyst", "status": "completed", ... }]
  }
}
```

---

## 9. Key Files Reference

```
campaign-performance-auditor/
├── server.ts                    # Express entry, /api/audit route
├── src/
│   ├── App.tsx                  # Main UI
│   ├── components/
│   │   ├── AuditVisualizations.tsx
│   │   └── ExecutiveReport.tsx
│   └── types/charts.ts
├── server/
│   ├── orchestration/workflow.ts
│   ├── routes/audit.ts
│   ├── agents/                  # 5 Gemini agents + base runner
│   ├── prompts/index.ts         # System prompts (edit here)
│   ├── tools/
│   │   ├── csv-analyzer.ts
│   │   ├── chart-data.ts
│   │   └── viz-selector.ts
│   └── lib/gemini.ts            # Gemini client (models, generateText)
├── scripts/generate_sample_data.py
├── marketing_brief.pdf          # Sample input
├── q2_performance_data.csv
├── internal_emails.txt
└── HANDOVER.md                  # This document
```

---

## 10. Troubleshooting

| Issue | Cause | Fix |
|-------|-------|-----|
| `The document has no pages` | Invalid/corrupt PDF for brief | Use a real PDF; run `head -c 5 marketing_brief.pdf` → should show `%PDF-` |
| Report still says "The Narrative" | Old server process | Restart `npm run dev` after prompt changes |
| Charts not visible | Scroll up — dashboard is above written report | — |
| Table not color-coded | Gap column must use format like `+72%` or `-6%` | Prompt enforces this; check LLM output |
| Empty Gemini response | Missing/invalid API key | Set `GEMINI_API_KEY` in `.env` |

---

## 11. Extension Points

- **Prompts:** `server/prompts/index.ts`
- **Chart types / selection:** `server/tools/chart-data.ts`, `server/tools/viz-selector.ts`
- **New agents:** Add under `server/agents/`, register in `workflow.ts`
- **Report styling:** `src/components/ExecutiveReport.tsx`
- **Chart styling:** `src/components/AuditVisualizations.tsx`
- **Models:** `server/lib/gemini.ts` (`DEFAULT_MODEL`, `ANALYSIS_MODEL`)

---

## 12. Sample Prompts to Try

Upload `marketing_brief.pdf`, `q2_performance_data.csv`, and `internal_emails.txt` for each run. Paste these into **Custom Instructions**.

### 1. Full CMO audit (default dashboard)

**Charts:** Line + Bar

```
Perform a full audit as CMO. Executive summary only — under 280 words. Compare Social vs Search channel performance and flag any CPA breaches.
```

---

### 2. Mid-April CPA spike

**Charts:** Line + Heatmap (+ Bar if Social/Search mentioned)

```
Full audit as CMO. Focus specifically on why Social CPA spiked in mid-April. Include a line chart and heatmap. Keep the written report concise.
```

---

### 3. Heatmap-first executive view

**Charts:** Heatmap

```
Executive summary for the board. Show a heatmap of CPA gap vs target by channel and date. Highlight where we breached target and for how long.
```

---

### 4. Channel comparison (bar chart)

**Charts:** Bar

```
Compare Social vs Search: average CPA vs brief target, spend, and conversions. Use a bar chart. Two immediate fixes only.
```

---

### 5. Trend timeline only

**Charts:** Line

```
Show CPA trend over time by channel as a line chart. Explain the inflection points with dates. No long narrative — key findings only.
```

---

### 6. All three chart types

**Charts:** Line + Bar + Heatmap

```
CMO audit with line chart, bar chart, and heatmap. Focus on operational delays vs metric changes. Performance scorecard with color-coded gaps.
```

---

### 7. Search / branded terms angle

**Charts:** Bar

```
Focus on Search channel only: CPA vs $35 target and impact of competitor bidding on branded terms. Compare channels with a bar chart.
```

---

### 8. Social creative failure

**Charts:** Line + Heatmap (+ Bar)

```
Why did Social underperform after April 10? Tie creative pivot delays to CPA spike. Include heatmap and line chart. Max 3 key findings.
```

---

### 9. Minimal executive brief

**Charts:** Line + Bar (default)

```
Bottom line up front. What failed, what worked, and two actions for this week. Keep it under 200 words.
```

---

### 10. Scorecard + actions focus

**Charts:** Heatmap (+ others if keywords overlap)

```
Audit Q2 performance. Emphasize the performance scorecard table and recommended actions. Include heatmap for CPA gaps by date.
```

---

### Quick keyword reference

| If the prompt contains… | Charts typically shown |
|-------------------------|-------------------------|
| `line chart`, `trend`, `spike`, `mid-april` | Line |
| `bar chart`, `compare`, `vs`, `channel` | Bar |
| `heatmap`, `matrix`, `grid` | Heatmap |
| `spike`, `gap`, `breach`, `over target` | Line + Heatmap |
| No chart keywords | Line + Bar |

---

*Document generated for project handover. Last updated: June 2026.*
