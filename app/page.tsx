"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseList } from "@/components/ExpenseList";
import { ExportDrawer } from "@/components/ExportDrawer";
import { LoadingState } from "@/components/LoadingState";
import { Modal } from "@/components/Modal";
import { SpendingCharts } from "@/components/SpendingCharts";
import { SummaryCards } from "@/components/SummaryCards";
import { useExpenses } from "@/hooks/useExpenses";
import { computeSummary, sortExpenses } from "@/lib/utils";

export default function DashboardPage() {
  const { expenses, isLoading, addExpense } = useExpenses();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const summary = useMemo(() => computeSummary(expenses), [expenses]);
  const recentExpenses = useMemo(() => sortExpenses(expenses, "date-desc").slice(0, 5), [expenses]);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">A snapshot of your spending activity.</p>
        </div>
        <div className="flex gap-2 self-start">
          <button
            type="button"
            onClick={() => setIsExportOpen(true)}
            disabled={expenses.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export Data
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

      <SummaryCards summary={summary} />
      <SpendingCharts summary={summary} />

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">Recent Expenses</h3>
          <Link href="/expenses" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            View all
          </Link>
        </div>
        <div className="mt-4">
          <ExpenseList expenses={recentExpenses} />
        </div>
      </div>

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

      {isExportOpen && (
        <ExportDrawer expenses={expenses} onClose={() => setIsExportOpen(false)} />
      )}
    </div>
  );
}
