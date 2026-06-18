import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "../lib/utils";

function gapCellStyle(value: string): string {
  const match = value.match(/([+-]?\d+(?:\.\d+)?)\s*%/);
  if (!match) return "bg-white text-slate-700";

  const percent = Number(match[1]);
  if (percent >= 50) return "bg-red-600 text-white font-semibold";
  if (percent >= 25) return "bg-red-100 text-red-800 font-semibold";
  if (percent >= 0) return "bg-amber-50 text-amber-900";
  if (percent >= -25) return "bg-emerald-50 text-emerald-800";
  return "bg-emerald-600 text-white font-semibold";
}

function sectionMeta(title: string): { label: string; subtitle: string; variant: "default" | "summary" | "actions" } {
  const normalized = title.toLowerCase();

  if (normalized.includes("bluf") || normalized.includes("executive summary")) {
    return { label: "Executive Summary", subtitle: "Bottom line up front", variant: "summary" };
  }
  if (normalized.includes("key finding") || normalized.includes("what happened")) {
    return { label: "Key Findings", subtitle: "Critical insights from the audit", variant: "default" };
  }
  if (normalized.includes("evidence") || normalized.includes("scorecard")) {
    return { label: "Performance Scorecard", subtitle: "Targets vs actuals — gap cells color-coded", variant: "default" };
  }
  if (normalized.includes("action") || normalized.includes("recommend")) {
    return { label: "Recommended Actions", subtitle: "Prioritized next steps", variant: "actions" };
  }
  if (normalized.includes("narrative")) {
    return { label: "What Happened", subtitle: "Root cause in brief", variant: "default" };
  }

  return { label: title.replace(/\([^)]*\)/g, "").trim(), subtitle: "", variant: "default" };
}

function parseSections(markdown: string): Array<{ title: string; body: string }> {
  const trimmed = markdown.trim();
  if (!trimmed) return [];

  const chunks = trimmed.split(/^## /m).filter(Boolean);
  return chunks.map((chunk) => {
    const newline = chunk.indexOf("\n");
    if (newline === -1) return { title: chunk.trim(), body: "" };
    return {
      title: chunk.slice(0, newline).trim(),
      body: chunk.slice(newline + 1).trim(),
    };
  });
}

const markdownComponents = {
  h3: ({ children }: { children?: React.ReactNode }) => (
    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide mt-1 mb-3 pb-2 border-b border-slate-200">
      {children}
    </h3>
  ),
  p: ({ children }: { children?: React.ReactNode }) => (
    <p className="text-slate-700 leading-relaxed mb-3 last:mb-0 text-[15px]">{children}</p>
  ),
  ul: ({ children }: { children?: React.ReactNode }) => (
    <ul className="space-y-3 mb-2 list-none pl-0">{children}</ul>
  ),
  ol: ({ children }: { children?: React.ReactNode }) => (
    <ol className="space-y-2 mb-2 list-decimal pl-5 text-slate-700">{children}</ol>
  ),
  li: ({ children }: { children?: React.ReactNode }) => (
    <li className="flex gap-3 text-slate-700 text-[15px] leading-relaxed">
      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" aria-hidden />
      <span className="flex-1">{children}</span>
    </li>
  ),
  strong: ({ children }: { children?: React.ReactNode }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  table: ({ children }: { children?: React.ReactNode }) => (
    <div className="overflow-x-auto rounded-lg border border-slate-200 my-2">
      <table className="w-full min-w-[520px] border-collapse text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }: { children?: React.ReactNode }) => (
    <thead className="bg-slate-900 text-white">{children}</thead>
  ),
  th: ({ children }: { children?: React.ReactNode }) => (
    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider">{children}</th>
  ),
  td: ({ children }: { children?: React.ReactNode }) => {
    const text = String(children ?? "").trim();
    const isGapColumn = /[+-]?\d+(?:\.\d+)?%/.test(text);
    return (
      <td
        className={cn(
          "px-4 py-3 border-t border-slate-100 align-top text-slate-700",
          isGapColumn && gapCellStyle(text)
        )}
      >
        {children}
      </td>
    );
  },
  tr: ({ children }: { children?: React.ReactNode }) => (
    <tr className="hover:bg-slate-50/80">{children}</tr>
  ),
};

function ReportSection({
  title,
  subtitle,
  children,
  variant,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  variant: "default" | "summary" | "actions";
}) {
  return (
    <section
      className={cn(
        "rounded-xl border mb-6 overflow-hidden shadow-sm",
        variant === "summary" && "border-blue-200",
        variant === "actions" && "border-slate-300",
        variant === "default" && "border-slate-200"
      )}
    >
      <header
        className={cn(
          "px-5 py-4 border-b",
          variant === "summary" && "border-blue-100 bg-gradient-to-r from-blue-50 to-slate-50",
          variant === "actions" && "border-slate-200 bg-slate-100",
          variant === "default" && "border-slate-100 bg-slate-50"
        )}
      >
        <h2 className="text-base md:text-lg font-bold text-slate-900 tracking-tight">{title}</h2>
        {subtitle ? <p className="text-xs text-slate-500 mt-1">{subtitle}</p> : null}
      </header>
      <div className="px-5 py-4 bg-white">{children}</div>
    </section>
  );
}

export function ExecutiveReport({ content }: { content: string }) {
  const sections = parseSections(content);

  if (sections.length === 0) {
    return (
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
        {content}
      </ReactMarkdown>
    );
  }

  return (
    <div className="executive-report">
      {sections.map((section) => {
        const meta = sectionMeta(section.title);
        return (
          <ReportSection
            key={section.title}
            title={meta.label}
            subtitle={meta.subtitle}
            variant={meta.variant}
          >
            {section.body ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                {section.body}
              </ReactMarkdown>
            ) : null}
          </ReportSection>
        );
      })}
    </div>
  );
}
