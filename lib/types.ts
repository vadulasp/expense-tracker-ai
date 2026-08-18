export type Category =
  | "Food"
  | "Transportation"
  | "Entertainment"
  | "Shopping"
  | "Bills"
  | "Other";

export interface Expense {
  id: string;
  date: string; // ISO date string (yyyy-mm-dd)
  amount: number;
  category: Category;
  description: string;
  createdAt: string;
}

export type ExpenseInput = Omit<Expense, "id" | "createdAt">;

export interface ExpenseFilters {
  search: string;
  category: Category | "All";
  startDate: string;
  endDate: string;
}

export type SortOption = "date-desc" | "date-asc" | "amount-desc" | "amount-asc";
