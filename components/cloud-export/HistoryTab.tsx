"use client";

import { Cloud, FileSpreadsheet, FileText, History, Mail, Share2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/cloudExportEngine";
import type { ExportHistoryEntry } from "@/lib/cloudExportStore";

interface HistoryTabProps {
  history: ExportHistoryEntry[];
}

function iconFor(destination: string) {
  if (destination === "Email") return Mail;
  if (destination === "Local Download") return FileSpreadsheet;
  if (destination === "Shared Link") return Share2;
  return Cloud;
}

export function HistoryTab({ history }: HistoryTabProps) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <History className="h-4 w-4 text-indigo-600" />
        <h3 className="text-sm font-semibold text-slate-900">Export History</h3>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Every export, sync, email, and share link generated from this browser.
      </p>

      {history.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-12 text-center">
          <FileText className="h-6 w-6 text-slate-300" />
          <p className="mt-2 text-sm text-slate-500">No exports yet — try Quick Export or Email.</p>
        </div>
      ) : (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">When</th>
                <th className="px-4 py-2.5 font-medium">Report</th>
                <th className="px-4 py-2.5 font-medium">Destination</th>
                <th className="px-4 py-2.5 font-medium">Format</th>
                <th className="px-4 py-2.5 text-right font-medium">Records</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((entry) => {
                const Icon = iconFor(entry.destination);
                return (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap px-4 py-2.5 text-slate-500">
                      {formatRelativeTime(entry.timestamp)}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{entry.label}</td>
                    <td className="px-4 py-2.5 text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5 text-slate-400" />
                        {entry.destination}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 uppercase text-slate-500">{entry.format}</td>
                    <td className="px-4 py-2.5 text-right text-slate-700">{entry.recordCount}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
