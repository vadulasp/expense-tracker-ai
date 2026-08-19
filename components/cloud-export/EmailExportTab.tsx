"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Mail, Send } from "lucide-react";
import { delay, isValidEmail } from "@/lib/cloudExportEngine";
import type { ExportHistoryEntry } from "@/lib/cloudExportStore";
import { applyTemplate, EXPORT_TEMPLATES, type TemplateId } from "@/lib/exportTemplates";
import type { Expense } from "@/lib/types";

interface EmailExportTabProps {
  expenses: Expense[];
  onExported: (entry: Omit<ExportHistoryEntry, "id" | "timestamp">) => void;
}

export function EmailExportTab({ expenses, onExported }: EmailExportTabProps) {
  const [recipient, setRecipient] = useState("");
  const [templateId, setTemplateId] = useState<TemplateId>("monthly-summary");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [lastSentTo, setLastSentTo] = useState<string | null>(null);

  const { rows, title } = applyTemplate(templateId, expenses);
  const template = EXPORT_TEMPLATES.find((t) => t.id === templateId)!;
  const canSend = isValidEmail(recipient) && rows.length > 0 && !isSending;

  async function handleSend() {
    if (!canSend) return;
    setIsSending(true);
    setLastSentTo(null);
    await delay(1100);
    setIsSending(false);
    setLastSentTo(recipient.trim());
    onExported({
      label: title,
      destination: "Email",
      format: template.format.toUpperCase(),
      recordCount: rows.length,
    });
    toast.success(`Sent "${title}" to ${recipient.trim()}`);
    setMessage("");
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <Mail className="h-4 w-4 text-indigo-600" />
        <h3 className="text-sm font-semibold text-slate-900">Email a Report</h3>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Send a snapshot straight to your inbox — great for sharing with a partner or accountant.
      </p>
      <p className="mt-1 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700">
        Demo mode: this simulates sending and won&apos;t deliver a real email.
      </p>

      <div className="mt-4 space-y-4">
        <div>
          <label htmlFor="email-recipient" className="block text-sm font-medium text-slate-700">
            Recipient email
          </label>
          <input
            id="email-recipient"
            type="email"
            placeholder="family@example.com"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label htmlFor="email-template" className="block text-sm font-medium text-slate-700">
            Report
          </label>
          <select
            id="email-template"
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value as TemplateId)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {EXPORT_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <p className="mt-1 text-xs text-slate-400">
            {rows.length} record{rows.length === 1 ? "" : "s"} will be included
          </p>
        </div>

        <div>
          <label htmlFor="email-message" className="block text-sm font-medium text-slate-700">
            Message <span className="text-slate-400">(optional)</span>
          </label>
          <textarea
            id="email-message"
            rows={3}
            placeholder="Here's this month's spending — let me know if anything looks off."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {isSending ? "Sending..." : "Send Report"}
        </button>

        {lastSentTo && !isSending && (
          <p className="text-sm text-emerald-600">Last sent to {lastSentTo}.</p>
        )}
      </div>
    </div>
  );
}
