"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import toast from "react-hot-toast";
import { Copy, Link2, Share2, Trash2 } from "lucide-react";
import {
  createSnapshot,
  listSnapshots,
  revokeSnapshot,
  type ExportHistoryEntry,
  type SharedSnapshot,
} from "@/lib/cloudExportStore";
import { applyTemplate, EXPORT_TEMPLATES, type TemplateId } from "@/lib/exportTemplates";
import type { Expense } from "@/lib/types";

interface SharingTabProps {
  expenses: Expense[];
  onExported: (entry: Omit<ExportHistoryEntry, "id" | "timestamp">) => void;
}

export function SharingTab({ expenses, onExported }: SharingTabProps) {
  const [templateId, setTemplateId] = useState<TemplateId>("all-data");
  const [snapshots, setSnapshots] = useState<SharedSnapshot[]>([]);
  const [qrDataUrls, setQrDataUrls] = useState<Record<string, string>>({});

  useEffect(() => {
    setSnapshots(listSnapshots());
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function generateMissingCodes() {
      for (const snapshot of snapshots) {
        if (qrDataUrls[snapshot.id]) continue;
        const url = shareUrlFor(snapshot.id);
        const dataUrl = await QRCode.toDataURL(url, { width: 140, margin: 1 });
        if (!cancelled) {
          setQrDataUrls((prev) => ({ ...prev, [snapshot.id]: dataUrl }));
        }
      }
    }
    generateMissingCodes();
    return () => {
      cancelled = true;
    };
  }, [snapshots, qrDataUrls]);

  function shareUrlFor(id: string): string {
    if (typeof window === "undefined") return `/shared/${id}`;
    return `${window.location.origin}/shared/${id}`;
  }

  function handleGenerate() {
    const { rows, title } = applyTemplate(templateId, expenses);
    if (rows.length === 0) {
      toast.error("No expenses match this selection.");
      return;
    }
    const snapshot = createSnapshot(title, rows);
    setSnapshots(listSnapshots());
    onExported({ label: title, destination: "Shared Link", format: "Link", recordCount: rows.length });
    toast.success("Share link created");
    return snapshot;
  }

  async function handleCopy(id: string) {
    try {
      await navigator.clipboard.writeText(shareUrlFor(id));
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy — copy it manually instead");
    }
  }

  function handleRevoke(id: string) {
    revokeSnapshot(id);
    setSnapshots(listSnapshots());
    toast.success("Link revoked");
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <Share2 className="h-4 w-4 text-indigo-600" />
        <h3 className="text-sm font-semibold text-slate-900">Shareable Links</h3>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Generate a read-only link (with a scannable QR code) to a snapshot of your data.
      </p>
      <p className="mt-1 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700">
        Demo mode: snapshots are stored in this browser only, so the link works when opened on this
        device — there&apos;s no cloud storage behind it yet, so it won&apos;t open elsewhere.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="share-template" className="block text-sm font-medium text-slate-700">
            What to share
          </label>
          <select
            id="share-template"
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
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500"
        >
          <Link2 className="h-4 w-4" />
          Generate Link
        </button>
      </div>

      <div className="mt-5 space-y-3">
        {snapshots.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-400">
            No share links yet.
          </div>
        )}
        {snapshots.map((snapshot) => (
          <div
            key={snapshot.id}
            className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              {qrDataUrls[snapshot.id] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrls[snapshot.id]}
                  alt={`QR code for ${snapshot.title}`}
                  className="h-16 w-16 rounded-md border border-slate-100"
                />
              )}
              <div>
                <p className="text-sm font-medium text-slate-900">{snapshot.title}</p>
                <p className="text-xs text-slate-500">
                  {snapshot.expenses.length} record{snapshot.expenses.length === 1 ? "" : "s"} · created{" "}
                  {new Date(snapshot.createdAt).toLocaleDateString()}
                </p>
                <p className="mt-1 max-w-xs truncate text-xs text-indigo-600">{shareUrlFor(snapshot.id)}</p>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => handleCopy(snapshot.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy link
              </button>
              <button
                type="button"
                onClick={() => handleRevoke(snapshot.id)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-500 transition-colors hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Revoke
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
