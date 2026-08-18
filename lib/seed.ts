import type { Expense } from "./types";

// Sample data shown on first run only, so the dashboard isn't empty.
// Dates are relative offsets (days ago) resolved at seed time, not baked in,
// so the demo always shows "current" activity regardless of when it's run.
const SAMPLE_TEMPLATE: Array<Omit<Expense, "id" | "createdAt" | "date"> & { daysAgo: number }> = [
  { daysAgo: 1, amount: 42.5, category: "Food", description: "Groceries at Trader Joe's" },
  { daysAgo: 2, amount: 15.0, category: "Transportation", description: "Uber ride downtown" },
  { daysAgo: 3, amount: 89.99, category: "Shopping", description: "New running shoes" },
  { daysAgo: 5, amount: 120.0, category: "Bills", description: "Internet & cable bill" },
  { daysAgo: 6, amount: 32.4, category: "Entertainment", description: "Movie night" },
  { daysAgo: 9, amount: 18.75, category: "Food", description: "Lunch with coworkers" },
  { daysAgo: 12, amount: 60.0, category: "Transportation", description: "Gas fill-up" },
  { daysAgo: 15, amount: 200.0, category: "Bills", description: "Electricity bill" },
  { daysAgo: 20, amount: 54.2, category: "Shopping", description: "New headphones" },
  { daysAgo: 28, amount: 25.0, category: "Entertainment", description: "Streaming subscriptions" },
  { daysAgo: 35, amount: 75.3, category: "Food", description: "Weekly grocery run" },
  { daysAgo: 42, amount: 10.0, category: "Other", description: "Miscellaneous purchase" },
];

function toISODate(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function buildSampleExpenses(): Expense[] {
  const now = new Date().toISOString();
  return SAMPLE_TEMPLATE.map((item, index) => ({
    id: `sample-${index}`,
    createdAt: now,
    date: toISODate(item.daysAgo),
    amount: item.amount,
    category: item.category,
    description: item.description,
  }));
}
