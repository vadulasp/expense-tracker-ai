"use client";

import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CATEGORY_COLORS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import type { SpendingSummary } from "@/lib/utils";

interface SpendingChartsProps {
  summary: SpendingSummary;
}

interface CurrencyTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CurrencyTooltip({ active, payload, label }: CurrencyTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      {label && <p className="font-medium text-slate-700">{label}</p>}
      <p className="text-slate-500">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export function SpendingCharts({ summary }: SpendingChartsProps) {
  const categoryData = summary.categoryBreakdown.filter((c) => c.amount > 0);
  const hasCategoryData = categoryData.length > 0;
  const hasTrendData = summary.monthlyTrend.length > 0;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">Spending by Category</h3>
        <p className="text-xs text-slate-500">Breakdown of all recorded expenses</p>
        {hasCategoryData ? (
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
            <ResponsiveContainer width="100%" height={220} className="sm:w-1/2">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="amount"
                  nameKey="category"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={2}
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category]} />
                  ))}
                </Pie>
                <Tooltip content={<CurrencyTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="w-full space-y-2 sm:w-1/2">
              {categoryData.map((entry) => (
                <li key={entry.category} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_COLORS[entry.category] }}
                    />
                    {entry.category}
                  </span>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(entry.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <EmptyChart message="Add an expense to see your category breakdown." />
        )}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">Monthly Trend</h3>
        <p className="text-xs text-slate-500">Last 6 months of activity</p>
        {hasTrendData ? (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={summary.monthlyTrend} margin={{ top: 16, right: 8, left: 8, bottom: 0 }}>
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#64748b", fontSize: 12 }}
                tickFormatter={(v) => `$${v}`}
                width={48}
              />
              <Tooltip cursor={{ fill: "#f1f5f9" }} content={<CurrencyTooltip />} />
              <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <EmptyChart message="Trend data will appear once you add expenses." />
        )}
      </div>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-52 items-center justify-center text-center text-sm text-slate-400">
      {message}
    </div>
  );
}
