import type { Expense } from "./types";

export type TemplateId = "tax-report" | "monthly-summary" | "category-analysis" | "all-data";

export interface ExportTemplate {
  id: TemplateId;
  name: string;
  description: string;
  format: "csv" | "pdf";
}

export const EXPORT_TEMPLATES: ExportTemplate[] = [
  {
    id: "tax-report",
    name: "Tax Report",
    description: "Every expense from this calendar year, itemized for your accountant",
    format: "pdf",
  },
  {
    id: "monthly-summary",
    name: "Monthly Summary",
    description: "This month's spending, totaled and broken down by category",
    format: "pdf",
  },
  {
    id: "category-analysis",
    name: "Category Analysis",
    description: "Every expense grouped by category to spot spending patterns",
    format: "pdf",
  },
  {
    id: "all-data",
    name: "All Data",
    description: "The complete, unfiltered expense history as a spreadsheet-ready file",
    format: "csv",
  },
];

export interface TemplateResult {
  rows: Expense[];
  title: string;
}

export function applyTemplate(id: TemplateId, expenses: Expense[]): TemplateResult {
  const now = new Date();

  if (id === "tax-report") {
    const year = now.getFullYear();
    return {
      rows: expenses.filter((e) => e.date.startsWith(String(year))),
      title: `Tax Report ${year}`,
    };
  }

  if (id === "monthly-summary") {
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const label = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    return {
      rows: expenses.filter((e) => e.date.startsWith(monthKey)),
      title: `Monthly Summary — ${label}`,
    };
  }

  if (id === "category-analysis") {
    return {
      rows: [...expenses].sort((a, b) => a.category.localeCompare(b.category) || b.date.localeCompare(a.date)),
      title: "Category Analysis",
    };
  }

  return { rows: expenses, title: "All Expenses" };
}
