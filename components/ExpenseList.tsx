"use client";

import { Pencil, Receipt, Trash2 } from "lucide-react";
import { CategoryBadge } from "./CategoryBadge";
import type { Expense } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

interface ExpenseListProps {
  expenses: Expense[];
  onEdit?: (expense: Expense) => void;
  onDelete?: (expense: Expense) => void;
}

export function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
  const showActions = Boolean(onEdit || onDelete);

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Receipt className="h-6 w-6" />
        </span>
        <p className="mt-3 text-sm font-medium text-slate-700">No expenses found</p>
        <p className="mt-1 text-sm text-slate-500">Try adjusting your filters or add a new expense.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="hidden w-full text-left text-sm sm:table">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3 font-medium">Date</th>
            <th className="px-4 py-3 font-medium">Description</th>
            <th className="px-4 py-3 font-medium">Category</th>
            <th className="px-4 py-3 text-right font-medium">Amount</th>
            {showActions && <th className="px-4 py-3 text-right font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {expenses.map((expense) => (
            <tr key={expense.id} className="transition-colors hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(expense.date)}</td>
              <td className="px-4 py-3 font-medium text-slate-900">{expense.description}</td>
              <td className="px-4 py-3">
                <CategoryBadge category={expense.category} />
              </td>
              <td className="px-4 py-3 text-right font-semibold text-slate-900">
                {formatCurrency(expense.amount)}
              </td>
              {showActions && (
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(expense)}
                        aria-label={`Edit ${expense.description}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(expense)}
                        aria-label={`Delete ${expense.description}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-slate-100 sm:hidden">
        {expenses.map((expense) => (
          <li key={expense.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-slate-900">{expense.description}</p>
                <p className="mt-0.5 text-xs text-slate-500">{formatDate(expense.date)}</p>
                <div className="mt-2">
                  <CategoryBadge category={expense.category} />
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-slate-900">{formatCurrency(expense.amount)}</p>
                {showActions && (
                  <div className="mt-2 flex justify-end gap-1">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(expense)}
                        aria-label={`Edit ${expense.description}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(expense)}
                        aria-label={`Delete ${expense.description}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
