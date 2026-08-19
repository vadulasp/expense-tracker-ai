"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FileJson,
  FileSpreadsheet,
  FileType,
  Loader2,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import {
  EXPORT_FORMATS,
  fileExtensionFor,
  runExport,
  sanitizeFilename,
  type ExportFormat,
} from "@/lib/exportEngine";
import type { Category, Expense } from "@/lib/types";
import { formatCurrency, formatDate, todayISO } from "@/lib/utils";

const FORMAT_ICONS: Record<ExportFormat, React.ComponentType<{ className?: string }>> = {
  csv: FileSpreadsheet,
  json: FileJson,
  pdf: FileType,
};

interface ExportDrawerProps {
  expenses: Expense[];
  onClose: () => void;
}

export function ExportDrawer({ expenses, onClose }: ExportDrawerProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<Category[]>(CATEGORIES);
  const [filename, setFilename] = useState(`expenses-export-${todayISO()}`);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setIsMounted(true));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((e) => !startDate || e.date >= startDate)
      .filter((e) => !endDate || e.date <= endDate)
      .filter((e) => selectedCategories.includes(e.category))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, startDate, endDate, selectedCategories]);

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  const allSelected = selectedCategories.length === CATEGORIES.length;
  const noneSelected = selectedCategories.length === 0;
  const trimmedFilename = filename.trim();
  const canExport = filteredExpenses.length > 0 && trimmedFilename.length > 0 && !isExporting;

  function toggleCategory(category: Category) {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category]
    );
  }

  async function handleExport() {
    if (!canExport) return;
    setIsExporting(true);
    try {
      await runExport({
        format,
        expenses: filteredExpenses,
        filename: sanitizeFilename(trimmedFilename),
      });
      toast.success(
        `Exported ${filteredExpenses.length} record${filteredExpenses.length === 1 ? "" : "s"} as ${format.toUpperCase()}`
      );
      onClose();
    } catch {
      toast.error("Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className={`absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ${
          isMounted ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        className={`relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isMounted ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Export Expenses</h2>
            <p className="text-sm text-slate-500">Choose a format, filter what&apos;s included, and export.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <section>
            <h3 className="text-sm font-semibold text-slate-900">Format</h3>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {EXPORT_FORMATS.map((option) => {
                const Icon = FORMAT_ICONS[option.value];
                const isActive = format === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormat(option.value)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-3 text-center transition-colors ${
                      isActive
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-sm font-medium">{option.label}</span>
                    <span className="text-[11px] leading-tight text-slate-400">{option.description}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-900">Date range</h3>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="export-start" className="block text-xs font-medium text-slate-500">
                  Start date
                </label>
                <input
                  id="export-start"
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label htmlFor="export-end" className="block text-xs font-medium text-slate-500">
                  End date
                </label>
                <input
                  id="export-end"
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Categories</h3>
              <button
                type="button"
                onClick={() => setSelectedCategories(allSelected ? [] : CATEGORIES)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-500"
              >
                {allSelected ? "Clear all" : "Select all"}
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((category) => (
                <label
                  key={category}
                  className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  {category}
                </label>
              ))}
            </div>
            {noneSelected && (
              <p className="mt-2 text-xs text-red-600">Select at least one category to export.</p>
            )}
          </section>

          <section>
            <h3 className="text-sm font-semibold text-slate-900">Filename</h3>
            <div className="mt-2 flex items-stretch overflow-hidden rounded-lg border border-slate-300 shadow-sm focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                className="min-w-0 flex-1 border-0 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-0"
              />
              <span className="flex items-center bg-slate-50 px-3 text-sm text-slate-500">
                .{fileExtensionFor(format)}
              </span>
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Preview</h3>
              <span className="text-xs text-slate-500">
                {filteredExpenses.length} record{filteredExpenses.length === 1 ? "" : "s"} ·{" "}
                {formatCurrency(totalAmount)}
              </span>
            </div>
            {filteredExpenses.length > 0 ? (
              <div className="mt-2 overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-3 py-2 font-medium">Date</th>
                      <th className="px-3 py-2 font-medium">Category</th>
                      <th className="px-3 py-2 font-medium">Description</th>
                      <th className="px-3 py-2 text-right font-medium">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredExpenses.slice(0, 6).map((e) => (
                      <tr key={e.id}>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-500">{formatDate(e.date)}</td>
                        <td className="px-3 py-2 text-slate-700">{e.category}</td>
                        <td className="max-w-[160px] truncate px-3 py-2 text-slate-700">{e.description}</td>
                        <td className="px-3 py-2 text-right font-medium text-slate-900">
                          {formatCurrency(e.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredExpenses.length > 6 && (
                  <div className="border-t border-slate-100 bg-slate-50 px-3 py-1.5 text-center text-xs text-slate-500">
                    + {filteredExpenses.length - 6} more row{filteredExpenses.length - 6 === 1 ? "" : "s"}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-2 rounded-lg border border-dashed border-slate-300 py-8 text-center text-sm text-slate-400">
                No expenses match these filters.
              </div>
            )}
          </section>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
          <p className="text-xs text-slate-500">
            {canExport
              ? `Ready to export ${filteredExpenses.length} record${filteredExpenses.length === 1 ? "" : "s"}`
              : "Adjust your filters or filename to continue"}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={!canExport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isExporting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isExporting ? "Exporting..." : `Export ${format.toUpperCase()}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
