import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { Expense } from "./types";
import { formatCurrency } from "./utils";

export type ExportFormat = "csv" | "json" | "pdf";

export const EXPORT_FORMATS: Array<{ value: ExportFormat; label: string; description: string }> = [
  { value: "csv", label: "CSV", description: "Opens in Excel, Sheets, Numbers" },
  { value: "json", label: "JSON", description: "For scripts and integrations" },
  { value: "pdf", label: "PDF", description: "Formatted report for sharing" },
];

const EXTENSIONS: Record<ExportFormat, string> = { csv: "csv", json: "json", pdf: "pdf" };

export function fileExtensionFor(format: ExportFormat): string {
  return EXTENSIONS[format];
}

export function sanitizeFilename(name: string): string {
  return name.trim().replace(/[^a-zA-Z0-9-_ ]/g, "").replace(/\s+/g, "-") || "expenses-export";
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

function buildCSV(expenses: Expense[]): string {
  const header = ["Date", "Category", "Amount", "Description"];
  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = expenses.map((e) =>
    [e.date, e.category, e.amount.toFixed(2), escapeCell(e.description)].join(",")
  );
  return [header.join(","), ...rows].join("\n");
}

function buildJSON(expenses: Expense[]): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    recordCount: expenses.length,
    totalAmount: expenses.reduce((sum, e) => sum + e.amount, 0),
    expenses: expenses.map((e) => ({
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

function buildPDF(expenses: Expense[], totalAmount: number): Blob {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text("Expense Report", 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated ${new Date().toLocaleString()}`, 14, 25);
  doc.text(
    `${expenses.length} record${expenses.length === 1 ? "" : "s"} · ${formatCurrency(totalAmount)} total`,
    14,
    31
  );

  autoTable(doc, {
    startY: 37,
    head: [["Date", "Category", "Amount", "Description"]],
    body: expenses.map((e) => [e.date, e.category, formatCurrency(e.amount), e.description]),
    headStyles: { fillColor: [79, 70, 229] },
    styles: { fontSize: 9, cellPadding: 3 },
    columnStyles: { 2: { halign: "right" } },
  });

  return doc.output("blob");
}

export interface ExportRequest {
  format: ExportFormat;
  expenses: Expense[];
  filename: string;
}

// Real async work for CSV/JSON is near-instant; the artificial delay keeps
// the loading state honest across formats rather than flickering for two
// of the three and only being real for PDF generation.
export async function runExport({ format, expenses, filename }: ExportRequest): Promise<void> {
  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);
  await new Promise((resolve) => setTimeout(resolve, 500));

  const fullFilename = `${filename}.${fileExtensionFor(format)}`;

  if (format === "csv") {
    downloadBlob(new Blob([buildCSV(expenses)], { type: "text/csv;charset=utf-8;" }), fullFilename);
  } else if (format === "json") {
    downloadBlob(
      new Blob([buildJSON(expenses)], { type: "application/json;charset=utf-8;" }),
      fullFilename
    );
  } else {
    downloadBlob(buildPDF(expenses, totalAmount), fullFilename);
  }
}
