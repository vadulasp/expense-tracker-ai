import type { Category } from "./types";

export const CATEGORIES: Category[] = [
  "Food",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Other",
];

// Tailwind-friendly hex values used for charts, badges and accents.
export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#f59e0b",
  Transportation: "#3b82f6",
  Entertainment: "#a855f7",
  Shopping: "#ec4899",
  Bills: "#ef4444",
  Other: "#64748b",
};

export const CATEGORY_BADGE_CLASSES: Record<Category, string> = {
  Food: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Transportation: "bg-blue-50 text-blue-700 ring-blue-600/20",
  Entertainment: "bg-purple-50 text-purple-700 ring-purple-600/20",
  Shopping: "bg-pink-50 text-pink-700 ring-pink-600/20",
  Bills: "bg-red-50 text-red-700 ring-red-600/20",
  Other: "bg-slate-100 text-slate-700 ring-slate-600/20",
};

export const STORAGE_KEY = "expense-tracker:expenses";
