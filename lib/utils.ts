import { CATEGORIES } from "./constants";
import type { Category, Expense, ExpenseFilters, SortOption } from "./types";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(year, (month ?? 1) - 1, day ?? 1);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  const search = filters.search.trim().toLowerCase();
  return expenses.filter((expense) => {
    if (filters.category !== "All" && expense.category !== filters.category) {
      return false;
    }
    if (filters.startDate && expense.date < filters.startDate) {
      return false;
    }
    if (filters.endDate && expense.date > filters.endDate) {
      return false;
    }
    if (search && !expense.description.toLowerCase().includes(search)) {
      return false;
    }
    return true;
  });
}

export function sortExpenses(expenses: Expense[], sort: SortOption): Expense[] {
  const sorted = [...expenses];
  switch (sort) {
    case "date-asc":
      return sorted.sort((a, b) => a.date.localeCompare(b.date));
    case "amount-desc":
      return sorted.sort((a, b) => b.amount - a.amount);
    case "amount-asc":
      return sorted.sort((a, b) => a.amount - b.amount);
    case "date-desc":
    default:
      return sorted.sort((a, b) => b.date.localeCompare(a.date));
  }
}

export interface SpendingSummary {
  total: number;
  thisMonth: number;
  lastMonth: number;
  monthOverMonthPct: number | null;
  topCategory: Category | null;
  topCategoryAmount: number;
  categoryBreakdown: Array<{ category: Category; amount: number }>;
  monthlyTrend: Array<{ month: string; amount: number }>;
  transactionCount: number;
  averageTransaction: number;
}

export function computeSummary(expenses: Expense[]): SpendingSummary {
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, "0")}`;

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const thisMonth = expenses
    .filter((e) => e.date.startsWith(currentMonthKey))
    .reduce((sum, e) => sum + e.amount, 0);
  const lastMonth = expenses
    .filter((e) => e.date.startsWith(lastMonthKey))
    .reduce((sum, e) => sum + e.amount, 0);

  const monthOverMonthPct =
    lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : thisMonth > 0 ? 100 : null;

  const categoryTotals = new Map<Category, number>();
  for (const category of CATEGORIES) categoryTotals.set(category, 0);
  for (const e of expenses) {
    categoryTotals.set(e.category, (categoryTotals.get(e.category) ?? 0) + e.amount);
  }
  const categoryBreakdown = Array.from(categoryTotals.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const topEntry = categoryBreakdown.find((c) => c.amount > 0) ?? null;

  const trendMap = new Map<string, number>();
  for (const e of expenses) {
    const key = e.date.slice(0, 7);
    trendMap.set(key, (trendMap.get(key) ?? 0) + e.amount);
  }
  const monthlyTrend = Array.from(trendMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6)
    .map(([key, amount]) => {
      const [year, month] = key.split("-").map(Number);
      const label = new Date(year, month - 1, 1).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
      return { month: label, amount };
    });

  return {
    total,
    thisMonth,
    lastMonth,
    monthOverMonthPct,
    topCategory: topEntry?.category ?? null,
    topCategoryAmount: topEntry?.amount ?? 0,
    categoryBreakdown,
    monthlyTrend,
    transactionCount: expenses.length,
    averageTransaction: expenses.length > 0 ? total / expenses.length : 0,
  };
}

export function exportExpensesToCSV(expenses: Expense[]): void {
  const header = ["Date", "Category", "Description", "Amount"];
  const escapeCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const rows = expenses.map((e) =>
    [e.date, e.category, escapeCell(e.description), e.amount.toFixed(2)].join(",")
  );
  const csv = [header.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = todayISO();
  link.href = url;
  link.download = `expenses-${date}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
