import type { Part } from "@google/genai";
import type { ChartSpec } from "./charts.js";

export type WorkflowStepStatus = "pending" | "running" | "completed" | "failed";

export interface WorkflowStep {
  agent: string;
  label: string;
  status: WorkflowStepStatus;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface AuditFiles {
  brief: Buffer;
  briefMimeType: string;
  performance: Buffer;
  performanceMimeType: string;
  comms: Buffer;
  commsMimeType: string;
}

export interface AuditInput {
  files: AuditFiles;
  performanceText: string;
  commsText: string;
  customPrompt?: string;
}

export interface PerformanceMetricsSummary {
  rowCount: number;
  channels: string[];
  dateRange: { start: string; end: string };
  channelMetrics: Array<{
    channel: string;
    totalSpend: number;
    totalConversions: number;
    avgCpa: number;
    cpaTrend: "improving" | "worsening" | "stable";
    cpaChangePercent: number;
  }>;
  anomalies: string[];
}

export interface AuditState {
  auditId: string;
  input: AuditInput;
  performanceMetrics?: PerformanceMetricsSummary;
  briefAnalysis?: string;
  performanceAnalysis?: string;
  commsAnalysis?: string;
  correlation?: string;
  report?: string;
  steps: WorkflowStep[];
}

export interface AuditResult {
  result: string;
  visualizations: ChartSpec[];
  workflow: {
    auditId: string;
    steps: WorkflowStep[];
  };
}

export interface AgentContext {
  onStepStart: (agent: string) => void;
  onStepComplete: (agent: string) => void;
  onStepFailed: (agent: string, error: string) => void;
}

export interface FilePart {
  part: Part;
  text: string;
}
