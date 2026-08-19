"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { CalendarClock } from "lucide-react";
import {
  SERVICE_LABELS,
  type ScheduleConfig,
  type ScheduleDestination,
  type ScheduleFrequency,
} from "@/lib/cloudExportStore";

interface ScheduleTabProps {
  schedule: ScheduleConfig | null;
  connectedDestinations: ScheduleDestination[];
  onSave: (config: ScheduleConfig) => void;
  onClear: () => void;
}

const FREQUENCY_LABELS: Record<ScheduleFrequency, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

function nextRunLabel(frequency: ScheduleFrequency): string {
  const next = new Date();
  if (frequency === "daily") next.setDate(next.getDate() + 1);
  if (frequency === "weekly") next.setDate(next.getDate() + 7);
  if (frequency === "monthly") next.setMonth(next.getMonth() + 1);
  return next.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
}

export function ScheduleTab({ schedule, connectedDestinations, onSave, onClear }: ScheduleTabProps) {
  const [frequency, setFrequency] = useState<ScheduleFrequency>(schedule?.frequency ?? "weekly");
  const [format, setFormat] = useState<"csv" | "pdf">(schedule?.format ?? "pdf");
  const [destination, setDestination] = useState<ScheduleDestination>(schedule?.destination ?? "email");

  const availableDestinations: ScheduleDestination[] = ["email", ...connectedDestinations];

  function handleSave() {
    onSave({ enabled: true, frequency, format, destination, createdAt: new Date().toISOString() });
    toast.success("Backup schedule saved");
  }

  return (
    <div>
      <div className="flex items-center gap-2">
        <CalendarClock className="h-4 w-4 text-indigo-600" />
        <h3 className="text-sm font-semibold text-slate-900">Automatic Backups</h3>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Set it once — a recurring export runs on the schedule you choose.
      </p>
      <p className="mt-1 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700">
        Demo mode: this saves your preference, but nothing runs in the background while the app is
        closed — there&apos;s no server behind it yet.
      </p>

      {schedule?.enabled && (
        <div className="mt-4 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
          <div>
            <p className="text-sm font-medium text-emerald-800">
              {FREQUENCY_LABELS[schedule.frequency]} backup to{" "}
              {schedule.destination === "email" ? "Email" : SERVICE_LABELS[schedule.destination]} (
              {schedule.format.toUpperCase()})
            </p>
            <p className="text-xs text-emerald-700">Next run: {nextRunLabel(schedule.frequency)}</p>
          </div>
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
          >
            Disable
          </button>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="schedule-frequency" className="block text-sm font-medium text-slate-700">
            Frequency
          </label>
          <select
            id="schedule-frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as ScheduleFrequency)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {Object.entries(FREQUENCY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="schedule-format" className="block text-sm font-medium text-slate-700">
            Format
          </label>
          <select
            id="schedule-format"
            value={format}
            onChange={(e) => setFormat(e.target.value as "csv" | "pdf")}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="pdf">PDF</option>
            <option value="csv">CSV</option>
          </select>
        </div>

        <div>
          <label htmlFor="schedule-destination" className="block text-sm font-medium text-slate-700">
            Destination
          </label>
          <select
            id="schedule-destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value as ScheduleDestination)}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {availableDestinations.map((dest) => (
              <option key={dest} value={dest}>
                {dest === "email" ? "Email" : SERVICE_LABELS[dest]}
              </option>
            ))}
          </select>
          {availableDestinations.length === 1 && (
            <p className="mt-1 text-xs text-slate-400">
              Connect a service under Integrations to unlock more destinations.
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-500"
      >
        {schedule?.enabled ? "Update Schedule" : "Enable Schedule"}
      </button>
    </div>
  );
}
