"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Share2 } from "lucide-react";
import { ExpenseList } from "@/components/ExpenseList";
import { getSnapshot, type SharedSnapshot } from "@/lib/cloudExportStore";
import { computeSummary, formatCurrency } from "@/lib/utils";

export default function SharedSnapshotPage() {
  const params = useParams<{ id: string }>();
  const [snapshot, setSnapshot] = useState<SharedSnapshot | null | undefined>(undefined);

  useEffect(() => {
    setSnapshot(getSnapshot(params.id));
  }, [params.id]);

  if (snapshot === undefined) {
    return null;
  }

  if (snapshot === null) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">This link isn&apos;t available.</p>
        <p className="mt-1 text-sm text-slate-500">
          Shared snapshots are stored in the browser that created them, so this link only works on
          that same device.
        </p>
      </div>
    );
  }

  const summary = computeSummary(snapshot.expenses);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2.5 text-sm text-indigo-700">
        <Share2 className="h-4 w-4" />
        You&apos;re viewing a shared, read-only snapshot.
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{snapshot.title}</h1>
        <p className="text-sm text-slate-500">
          Created {new Date(snapshot.createdAt).toLocaleString()} · {snapshot.expenses.length} record
          {snapshot.expenses.length === 1 ? "" : "s"} · {formatCurrency(summary.total)} total
        </p>
      </div>

      <ExpenseList expenses={snapshot.expenses} />
    </div>
  );
}
