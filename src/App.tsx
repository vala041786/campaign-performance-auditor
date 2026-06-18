import React, { useState } from 'react';
import { FileText, Database, Mail, Loader2, CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import { AuditVisualizations } from './components/AuditVisualizations';
import { ExecutiveReport } from './components/ExecutiveReport';
import { cn } from './lib/utils';
import type { ChartSpec } from './types/charts';

const PIPELINE_STEPS = [
  { agent: 'metrics-processor', label: 'Pre-processing performance metrics' },
  { agent: 'brief-analyst', label: 'Analyzing marketing brief' },
  { agent: 'performance-analyst', label: 'Analyzing performance data' },
  { agent: 'comms-analyst', label: 'Analyzing internal communications' },
  { agent: 'correlation-agent', label: 'Correlating gaps with context' },
  { agent: 'executive-synthesizer', label: 'Synthesizing executive report' },
];

type WorkflowStepStatus = 'pending' | 'running' | 'completed' | 'failed';

interface WorkflowStep {
  agent: string;
  label: string;
  status: WorkflowStepStatus;
}

export default function App() {
  const [brief, setBrief] = useState<File | null>(null);
  const [performance, setPerformance] = useState<File | null>(null);
  const [comms, setComms] = useState<File | null>(null);
  const [prompt, setPrompt] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [visualizations, setVisualizations] = useState<ChartSpec[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [auditId, setAuditId] = useState<string | null>(null);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);

  const handleAudit = async () => {
    if (!brief || !performance || !comms) {
      setError("Strategic analysis requires all three intelligence sources.");
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);
    setVisualizations([]);
    setAuditId(null);
    setWorkflowSteps(PIPELINE_STEPS.map((step) => ({ ...step, status: 'pending' })));

    const formData = new FormData();
    formData.append('brief', brief);
    formData.append('performance', performance);
    formData.append('comms', comms);
    if (prompt) {
      formData.append('customPrompt', prompt);
    }

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate audit report');
      }

      setReport(data.result);
      setVisualizations(data.visualizations ?? []);
      setAuditId(data.workflow?.auditId ?? null);
      setWorkflowSteps(data.workflow?.steps ?? []);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-slate-50 text-slate-900 font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-slate-900 text-white flex items-center justify-between px-6 lg:px-8 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center font-bold text-lg italic uppercase">
            C
          </div>
          <h1 className="text-lg lg:text-xl font-semibold tracking-tight uppercase">
            Campaign Performance Auditor 
            <span className="text-blue-400 font-normal text-sm ml-2 hidden md:inline">// ELITE AI CMO</span>
          </h1>
        </div>
        <div className="flex items-center space-x-6 text-sm">
          <div className="hidden md:flex items-center space-x-2">
            <span className={cn("w-2 h-2 rounded-full", loading ? "bg-amber-400 animate-pulse" : "bg-emerald-400")}></span>
            <span className="text-slate-300 uppercase">SYSTEM STATUS: {loading ? 'ANALYZING' : 'READY'}</span>
          </div>
          <div className="bg-slate-800 px-3 py-1 rounded text-slate-400 border border-slate-700 hidden sm:block">
            {auditId ? `AUDIT_ID: ${auditId}` : 'ORCHESTRATION: STANDBY'}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* Sidebar: Data Sources */}
        <aside className="w-full md:w-72 bg-white border-r border-slate-200 p-6 flex flex-col space-y-6 overflow-y-auto shrink-0 z-10 md:shadow-none shadow-md">
          <section>
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Ingested Intelligence</h2>
            <div className="space-y-3">
              <FileInput 
                id="brief"
                label="PDF: Marketing Brief"
                icon={<FileText className="w-4 h-4" />}
                accept="application/pdf"
                file={brief}
                onChange={setBrief}
                colorClass="bg-red-400"
              />
              
              <FileInput 
                id="performance"
                label="CSV: Performance Data"
                icon={<Database className="w-4 h-4" />}
                accept=".csv,text/csv"
                file={performance}
                onChange={setPerformance}
                colorClass="bg-blue-400"
              />
              
              <FileInput 
                id="comms"
                label="TXT: Internal Comms"
                icon={<Mail className="w-4 h-4" />}
                accept="text/plain"
                file={comms}
                onChange={setComms}
                colorClass="bg-slate-400"
              />
            </div>
            {error && (
              <div className="mt-4 p-3 bg-red-50 text-red-700 text-xs rounded border border-red-100 flex gap-2 font-medium">
                <span>{error}</span>
              </div>
            )}
          </section>

          <section className="pt-4 border-t border-slate-100">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Custom Instructions</h2>
            <textarea
              className="w-full text-xs p-3 rounded border border-slate-200 bg-slate-50 focus:bg-white focus:ring-1 focus:ring-slate-300 outline-none resize-none placeholder:text-slate-400 transition-colors"
              rows={4}
              placeholder="e.g. Full audit as CMO — focus on mid-April CPA spike. Include line chart and heatmap."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </section>

          <section className="pt-4 border-t border-slate-100 hidden lg:block">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Audit Parameters</h2>
            <ul className="text-xs space-y-2 text-slate-600">
              <li className="flex justify-between items-center">
                <span>Confidence:</span> 
                <span className="font-mono font-bold bg-slate-100 px-2 rounded">HIGH</span>
              </li>
              <li className="flex justify-between items-center">
                <span>Analysis:</span> 
                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 rounded">DEEP_DIVE</span>
              </li>
              <li className="flex justify-between items-center">
                <span>Pipeline:</span> 
                <span className="font-mono font-bold bg-slate-100 px-2 rounded">6 AGENTS</span>
              </li>
              <li className="flex justify-between items-center">
                <span>Engine:</span> 
                <span className="font-mono font-bold bg-slate-100 px-2 rounded">GEMINI 2.5</span>
              </li>
            </ul>
          </section>

          <div className="mt-auto pt-4">
            <button
              onClick={handleAudit}
              disabled={loading}
              className={cn(
                "w-full py-3 rounded font-bold text-sm shadow-lg border-b-4 uppercase transition-all flex items-center justify-center gap-2",
                loading 
                  ? "bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed" 
                  : "bg-slate-900 text-white border-slate-700 hover:bg-slate-800"
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  ANALYZING DATA...
                </>
              ) : (
                'GENERATE REPORT'
              )}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto flex flex-col space-y-6 bg-slate-50 relative">
          {loading ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-50/80 backdrop-blur-sm z-10 p-8">
               <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-6" />
               <p className="text-sm font-bold uppercase tracking-widest text-slate-600 mb-6">Agent orchestration in progress</p>
               <div className="w-full max-w-md space-y-2">
                 {PIPELINE_STEPS.map((step, index) => (
                   <PipelineStepRow
                     key={step.agent}
                     label={step.label}
                     status={loading ? (index === 0 ? 'running' : 'pending') : 'pending'}
                   />
                 ))}
               </div>
             </div>
          ) : report ? (
             <div className="bg-white p-6 md:p-8 shadow-sm ring-1 ring-slate-200 rounded">
               {workflowSteps.length > 0 && (
                 <div className="mb-6 pb-4 border-b border-slate-100">
                   <h3 className="text-xs font-black text-slate-400 uppercase mb-3 tracking-widest">Agent Pipeline</h3>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                     {workflowSteps.map((step) => (
                       <PipelineStepRow key={step.agent} label={step.label} status={step.status} />
                     ))}
                   </div>
                 </div>
               )}
               {visualizations.length > 0 && <AuditVisualizations charts={visualizations} />}
               <header className="mb-5 pb-4 border-b-2 border-slate-900">
                 <p className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-1">
                   Written Audit
                 </p>
                 <h3 className="text-lg font-bold text-slate-900">Executive Intelligence Report</h3>
               </header>
               <ExecutiveReport content={report} />
             </div>
          ) : (
             <div className="flex-1 bg-white rounded ring-1 ring-slate-200 flex flex-col items-center justify-center text-center p-8 text-slate-400">
               <div className="flex gap-4 mb-6">
                 <div className="w-2 h-16 bg-red-400 rounded-sm"></div>
                 <div className="w-2 h-16 bg-blue-400 rounded-sm"></div>
                 <div className="w-2 h-16 bg-slate-400 rounded-sm"></div>
               </div>
               <h3 className="text-lg font-bold text-slate-500 mb-2 uppercase tracking-tight">System Ready</h3>
               <p className="max-w-sm text-sm text-slate-400">
                 Upload the requested data artifacts to initialize the semantic correlation engine.
               </p>
             </div>
          )}
        </main>
      </div>

      {/* Footer / Status Bar */}
      <footer className="h-10 bg-white border-t border-slate-200 flex items-center justify-between px-6 lg:px-8 text-[10px] text-slate-400 uppercase tracking-widest shrink-0">
        <span className="hidden sm:inline">Last Pulse: {new Date().getTime() % 100}ms Ago</span>
        <span className="font-mono hidden md:inline text-center flex-1">// AGENT ORCHESTRATION v5.0 //</span>
        <span>Confidential Intelligence</span>
      </footer>
    </div>
  );
}

function PipelineStepRow({
  label,
  status,
}: {
  label: string;
  status: WorkflowStepStatus;
}) {
  const Icon =
    status === 'completed' ? CheckCircle2 :
    status === 'failed' ? AlertCircle :
    status === 'running' ? Loader2 :
    Circle;

  return (
    <div className={cn(
      "flex items-center gap-2 text-xs px-3 py-2 rounded border",
      status === 'completed' && "bg-emerald-50 border-emerald-100 text-emerald-700",
      status === 'running' && "bg-blue-50 border-blue-100 text-blue-700",
      status === 'failed' && "bg-red-50 border-red-100 text-red-700",
      status === 'pending' && "bg-slate-50 border-slate-100 text-slate-400",
    )}>
      <Icon className={cn("w-3.5 h-3.5 shrink-0", status === 'running' && "animate-spin")} />
      <span className="truncate">{label}</span>
    </div>
  );
}

function FileInput({ 
  id, 
  label, 
  icon, 
  accept, 
  file, 
  onChange,
  colorClass
}: { 
  id: string; 
  label: string; 
  icon: React.ReactNode; 
  accept: string; 
  file: File | null; 
  onChange: (file: File | null) => void;
  colorClass: string;
}) {
  return (
    <div className="group relative">
      <input
        type="file"
        id={id}
        accept={accept}
        onChange={(e) => onChange(e.target.files?.[0] || null)}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
      />
      <div className={cn(
        "flex items-center p-3 border rounded transition-colors group-hover:border-slate-300 group-hover:bg-slate-100",
        file 
          ? "border-slate-300 bg-white shadow-sm" 
          : "border-slate-200 bg-slate-50"
      )}>
        <div className={cn("w-2 h-10 rounded-sm mr-3 shrink-0 transition-colors", file ? colorClass : "bg-slate-200")}></div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-slate-800 flex items-center gap-2 truncate">
            {label}
          </p>
          <p className={cn("text-[10px] italic truncate mt-0.5 font-medium", file ? "text-blue-600" : "text-slate-500")}>
            {file ? file.name : "Awaiting upload..."}
          </p>
        </div>
      </div>
    </div>
  );
}
