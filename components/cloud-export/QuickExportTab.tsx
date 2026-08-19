"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FileText, Loader2, Sparkles } from "lucide-react";
import { downloadCSV, downloadPDFReport, delay, sanitizeFilename } from "@/lib/cloudExportEngine";
import type { ExportHistoryEntry } from "@/lib/cloudExportStore";
import { applyTemplate, EXPORT_TEMPLATES, type TemplateId } from "@/lib/exportTemplates";
import type { Expense } from "@/lib/types";

interface QuickExportTabProps {
  expenses: Expense[];
  onExported: (entry: Omit<ExportHistoryEntry, "id" | "timestamp">) => void;
}

export function QuickExportTab({ expenses, onExported }: QuickExportTabProps) {
  const [runningId, setRunningId] = useState<TemplateId | null>(null);

  async function handleRun(id: TemplateId) {
    setRunningId(id);
    const { rows, title } = applyTemplate(id, expenses);
    const template = EXPORT_TEMPLATES.find((t) => t.id === id)!;
    await delay(500);

    if (rows.length === 0) {
      toast.error("No expenses match this template yet.");
      setRunningId(null);
      return;
    }

    const filename = sanitizeFilename(title);
    if (template.format === "csv") {
      downloadCSV(rows, `${filename}.csv`);
    } else {
      downloadPDFReport(rows, title, `${filename}.pdf`);
    }

    onExported({
      label: title,
      destination: "Local Download",
      format: template.format.toUpperCase(),
      recordCount: rows.length,
    });
    toast.success(`${title} exported`);
    setRunningId(null);
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-indigo-600" />
        <h3 className="text-sm font-semibold text-slate-900">Quick Export Templates</h3>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Pre-built reports for common situations — one click, no configuration.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {EXPORT_TEMPLATES.map((template) => {
          const isRunning = runningId === template.id;
          return (
            <button
              key={template.id}
              type="button"
              onClick={() => handleRun(template.id)}
              disabled={runningId !== null}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                {isRunning ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <FileText className="h-4.5 w-4.5" />}
              </span>
              <span>
                <span className="flex items-center gap-2">
                  <span className="text-sm font-medium text-slate-900">{template.name}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-500">
                    {template.format}
                  </span>
                </span>
                <span className="mt-0.5 block text-xs text-slate-500">{template.description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
