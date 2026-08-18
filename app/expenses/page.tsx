"use client";

import { useMemo, useState } from "react";
import { Download, Plus } from "lucide-react";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseList } from "@/components/ExpenseList";
import { FilterBar } from "@/components/FilterBar";
import { LoadingState } from "@/components/LoadingState";
import { Modal } from "@/components/Modal";
import { useExpenses } from "@/hooks/useExpenses";
import type { Expense, ExpenseFilters, SortOption } from "@/lib/types";
import { exportExpensesToCSV, filterExpenses, formatCurrency, sortExpenses } from "@/lib/utils";

const EMPTY_FILTERS: ExpenseFilters = {
  search: "",
  category: "All",
  startDate: "",
  endDate: "",
};

export default function ExpensesPage() {
  const { expenses, isLoading, addExpense, updateExpense, deleteExpense } = useExpenses();
  const [filters, setFilters] = useState<ExpenseFilters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortOption>("date-desc");
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);

  const visibleExpenses = useMemo(() => {
    return sortExpenses(filterExpenses(expenses, filters), sort);
  }, [expenses, filters, sort]);

  const visibleTotal = useMemo(
    () => visibleExpenses.reduce((sum, e) => sum + e.amount, 0),
    [visibleExpenses]
  );

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Expenses</h1>
          <p className="text-sm text-slate-500">
            {visibleExpenses.length} of {expenses.length} expense{expenses.length === 1 ? "" : "s"} &middot;{" "}
            {formatCurrency(visibleTotal)} shown
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportExpensesToCSV(visibleExpenses)}
            disabled={visibleExpenses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Add Expense
          </button>
        </div>
      </div>

      <FilterBar filters={filters} onChange={setFilters} sort={sort} onSortChange={setSort} />

      <ExpenseList
        expenses={visibleExpenses}
        onEdit={(expense) => setEditingExpense(expense)}
        onDelete={(expense) => setDeletingExpense(expense)}
      />

      {isAddOpen && (
        <Modal title="Add Expense" onClose={() => setIsAddOpen(false)}>
          <ExpenseForm
            onSubmit={(input) => {
              addExpense(input);
              setIsAddOpen(false);
            }}
            onCancel={() => setIsAddOpen(false)}
          />
        </Modal>
      )}

      {editingExpense && (
        <Modal title="Edit Expense" onClose={() => setEditingExpense(null)}>
          <ExpenseForm
            initialValue={editingExpense}
            submitLabel="Save Changes"
            onSubmit={(input) => {
              updateExpense(editingExpense.id, input);
              setEditingExpense(null);
            }}
            onCancel={() => setEditingExpense(null)}
          />
        </Modal>
      )}

      {deletingExpense && (
        <ConfirmDialog
          title="Delete Expense"
          message={`Are you sure you want to delete "${deletingExpense.description}"? This cannot be undone.`}
          onConfirm={() => {
            deleteExpense(deletingExpense.id);
            setDeletingExpense(null);
          }}
          onCancel={() => setDeletingExpense(null)}
        />
      )}
    </div>
  );
}
