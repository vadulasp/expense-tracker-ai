import { ArrowDownRight, ArrowUpRight, PiggyBank, Receipt, TrendingUp, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { SpendingSummary } from "@/lib/utils";

interface SummaryCardsProps {
  summary: SpendingSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const trendUp = (summary.monthOverMonthPct ?? 0) >= 0;

  const cards = [
    {
      label: "Total Spending",
      value: formatCurrency(summary.total),
      icon: Wallet,
      accent: "bg-indigo-50 text-indigo-600",
      footer: `${summary.transactionCount} transaction${summary.transactionCount === 1 ? "" : "s"}`,
    },
    {
      label: "This Month",
      value: formatCurrency(summary.thisMonth),
      icon: TrendingUp,
      accent: "bg-emerald-50 text-emerald-600",
      footer:
        summary.monthOverMonthPct === null ? (
          "No data last month"
        ) : (
          <span className={trendUp ? "text-red-600" : "text-emerald-600"}>
            {trendUp ? (
              <ArrowUpRight className="inline h-3.5 w-3.5" />
            ) : (
              <ArrowDownRight className="inline h-3.5 w-3.5" />
            )}{" "}
            {Math.abs(summary.monthOverMonthPct).toFixed(0)}% vs last month
          </span>
        ),
    },
    {
      label: "Top Category",
      value: summary.topCategory ?? "—",
      icon: PiggyBank,
      accent: "bg-amber-50 text-amber-600",
      footer: summary.topCategory ? formatCurrency(summary.topCategoryAmount) : "No expenses yet",
    },
    {
      label: "Average Transaction",
      value: formatCurrency(summary.averageTransaction),
      icon: Receipt,
      accent: "bg-purple-50 text-purple-600",
      footer: "Per recorded expense",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.accent}`}>
              <card.icon className="h-4.5 w-4.5" size={18} />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">{card.value}</p>
          <p className="mt-1 text-xs text-slate-500">{card.footer}</p>
        </div>
      ))}
    </div>
  );
}
