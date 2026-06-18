import {
  briefAnalyst,
  commsAnalyst,
  correlationAgent,
  executiveSynthesizer,
  performanceAnalyst,
  runAgent,
} from "../agents/index.js";
import { toFilePart } from "../lib/files.js";
import { buildVisualizations } from "../tools/chart-data.js";
import { analyzePerformanceCsv } from "../tools/csv-analyzer.js";
import { selectVisualizationTypes } from "../tools/viz-selector.js";
import type {
  AgentContext,
  AuditInput,
  AuditResult,
  AuditState,
  WorkflowStep,
} from "../types/audit.js";

const WORKFLOW_AGENTS = [
  { name: "metrics-processor", label: "Pre-processing performance metrics" },
  { name: briefAnalyst.name, label: briefAnalyst.label },
  { name: performanceAnalyst.name, label: performanceAnalyst.label },
  { name: commsAnalyst.name, label: commsAnalyst.label },
  { name: correlationAgent.name, label: correlationAgent.label },
  { name: executiveSynthesizer.name, label: executiveSynthesizer.label },
];

function createInitialState(input: AuditInput): AuditState {
  const auditId = `AUDIT-${Date.now().toString(36).toUpperCase()}`;

  return {
    auditId,
    input,
    steps: WORKFLOW_AGENTS.map((agent) => ({
      agent: agent.name,
      label: agent.label,
      status: "pending" as const,
    })),
  };
}

function createAgentContext(state: AuditState): AgentContext {
  return {
    onStepStart(agentName) {
      const step = state.steps.find((s) => s.agent === agentName);
      if (step) {
        step.status = "running";
        step.startedAt = new Date().toISOString();
      }
    },
    onStepComplete(agentName) {
      const step = state.steps.find((s) => s.agent === agentName);
      if (step) {
        step.status = "completed";
        step.completedAt = new Date().toISOString();
      }
    },
    onStepFailed(agentName, error) {
      const step = state.steps.find((s) => s.agent === agentName);
      if (step) {
        step.status = "failed";
        step.error = error;
        step.completedAt = new Date().toISOString();
      }
    },
  };
}

function markStep(
  state: AuditState,
  agentName: string,
  status: WorkflowStep["status"]
): void {
  const step = state.steps.find((s) => s.agent === agentName);
  if (step) {
    step.status = status;
    if (status === "running") step.startedAt = new Date().toISOString();
    if (status === "completed") step.completedAt = new Date().toISOString();
  }
}

export async function runAuditWorkflow(input: AuditInput): Promise<AuditResult> {
  const state = createInitialState(input);
  const ctx = createAgentContext(state);

  const brief = toFilePart(input.files.brief, input.files.briefMimeType);
  const performance = toFilePart(input.files.performance, input.files.performanceMimeType);
  const comms = toFilePart(input.files.comms, input.files.commsMimeType);

  // Phase 1: Deterministic pre-processing
  markStep(state, "metrics-processor", "running");
  state.performanceMetrics = analyzePerformanceCsv(input.performanceText);
  markStep(state, "metrics-processor", "completed");

  // Phase 2: Parallel specialist analysis
  const [briefAnalysis, performanceAnalysis, commsAnalysis] = await Promise.all([
    runAgent(briefAnalyst, { briefPart: brief.part }, ctx),
    runAgent(
      performanceAnalyst,
      { performancePart: performance.part, metrics: state.performanceMetrics },
      ctx
    ),
    runAgent(commsAnalyst, { commsPart: comms.part }, ctx),
  ]);

  state.briefAnalysis = briefAnalysis;
  state.performanceAnalysis = performanceAnalysis;
  state.commsAnalysis = commsAnalysis;

  // Phase 3: Correlation
  state.correlation = await runAgent(
    correlationAgent,
    { briefAnalysis, performanceAnalysis, commsAnalysis },
    ctx
  );

  const visualizationTypes = selectVisualizationTypes(input.customPrompt);
  const visualizations = buildVisualizations({
    csvText: input.performanceText,
    metrics: state.performanceMetrics,
    briefAnalysis: state.briefAnalysis,
    types: visualizationTypes,
  });

  // Phase 4: Executive synthesis
  state.report = await runAgent(
    executiveSynthesizer,
    {
      correlation: state.correlation,
      customPrompt: input.customPrompt,
      visualizations,
    },
    ctx
  );

  return {
    result: state.report,
    visualizations,
    workflow: {
      auditId: state.auditId,
      steps: state.steps,
    },
  };
}
