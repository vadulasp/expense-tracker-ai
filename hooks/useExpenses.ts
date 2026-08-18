"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { STORAGE_KEY } from "@/lib/constants";
import { buildSampleExpenses } from "@/lib/seed";
import { generateId, loadExpenses, persistExpenses } from "@/lib/storage";
import type { Expense, ExpenseInput } from "@/lib/types";

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const isFirstRun = window.localStorage.getItem(STORAGE_KEY) === null;
    const initial = isFirstRun ? buildSampleExpenses() : loadExpenses();
    if (isFirstRun) {
      persistExpenses(initial);
    }
    setExpenses(initial);
    setIsLoading(false);
  }, []);

  const addExpense = useCallback((input: ExpenseInput) => {
    setExpenses((prev) => {
      const next: Expense = {
        ...input,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      const updated = [next, ...prev];
      persistExpenses(updated);
      return updated;
    });
    toast.success("Expense added");
  }, []);

  const updateExpense = useCallback((id: string, input: ExpenseInput) => {
    setExpenses((prev) => {
      const updated = prev.map((e) => (e.id === id ? { ...e, ...input } : e));
      persistExpenses(updated);
      return updated;
    });
    toast.success("Expense updated");
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      persistExpenses(updated);
      return updated;
    });
    toast.success("Expense deleted");
  }, []);

  return { expenses, isLoading, addExpense, updateExpense, deleteExpense };
}
