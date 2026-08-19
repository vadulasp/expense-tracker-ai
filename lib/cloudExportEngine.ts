import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { CATEGORIES } from "./constants";
import type { Category, Expense } from "./types";
import { formatCurrency } from "./utils";

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCSV(rows: Expense[], filename: string): void {
  const header = ["Date", "Category", "Description", "Amount"];
  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const lines = rows.map((e) =>
    [e.date, e.category, escapeCell(e.description), e.amount.toFixed(2)].join(",")
  );
  const csv = [header.join(","), ...lines].join("\n");
  downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8;" }), filename);
}

function categoryTotals(rows: Expense[]): Array<{ category: Category; amount: number }> {
  const totals = new Map<Category, number>();
  for (const category of CATEGORIES) totals.set(category, 0);
  for (const e of rows) totals.set(e.category, (totals.get(e.category) ?? 0) + e.amount);
  return Array.from(totals.entries())
    .map(([category, amount]) => ({ category, amount }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function downloadPDFReport(rows: Expense[], title: string, filename: string): void {
  const doc = new jsPDF();
  const total = rows.reduce((sum, e) => sum + e.amount, 0);

  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(title, 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 25);
  doc.text(`${rows.length} record${rows.length === 1 ? "" : "s"} · ${formatCurrency(total)} total`, 14, 31);

  const breakdown = categoryTotals(rows);
  let nextY = 37;
  if (breakdown.length > 0) {
    autoTable(doc, {
      startY: nextY,
      head: [["Category", "Total"]],
      body: breakdown.map((c) => [c.category, formatCurrency(c.amount)]),
      headStyles: { fillColor: [100, 116, 139] },
      styles: { fontSize: 9, cellPadding: 2.5 },
      columnStyles: { 1: { halign: "right" } },
      tableWidth: 90,
    });
    nextY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  }

  autoTable(doc, {
    startY: nextY,
    head: [["Date", "Category", "Description", "Amount"]],
    body: rows.map((e) => [e.date, e.category, e.description, formatCurrency(e.amount)]),
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: { 3: { halign: "right" } },
  });

  downloadBlob(doc.output("blob"), filename);
}

export function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function sanitizeFilename(name: string): string {
  return name.trim().replace(/[^a-zA-Z0-9-_ ]/g, "").replace(/\s+/g, "-") || "export";
}
