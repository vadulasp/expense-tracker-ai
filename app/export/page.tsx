"use client";

import { useState } from "react";
import {
  CalendarClock,
  FolderSync,
  History,
  Mail,
  Share2,
  Sparkles,
} from "lucide-react";
import { EmailExportTab } from "@/components/cloud-export/EmailExportTab";
import { HistoryTab } from "@/components/cloud-export/HistoryTab";
import { IntegrationsTab } from "@/components/cloud-export/IntegrationsTab";
import { QuickExportTab } from "@/components/cloud-export/QuickExportTab";
import { ScheduleTab } from "@/components/cloud-export/ScheduleTab";
import { SharingTab } from "@/components/cloud-export/SharingTab";
import { LoadingState } from "@/components/LoadingState";
import { useCloudExport } from "@/hooks/useCloudExport";
import { useExpenses } from "@/hooks/useExpenses";
import type { ServiceId } from "@/lib/cloudExportStore";

type TabId = "quick" | "email" | "integrations" | "schedule" | "sharing" | "history";

const TABS: Array<{ id: TabId; label: string; icon: typeof Sparkles }> = [
  { id: "quick", label: "Quick Export", icon: Sparkles },
  { id: "email", label: "Email", icon: Mail },
  { id: "integrations", label: "Integrations", icon: FolderSync },
  { id: "schedule", label: "Schedule", icon: CalendarClock },
  { id: "sharing", label: "Sharing", icon: Share2 },
  { id: "history", label: "History", icon: History },
];

export default function ExportHubPage() {
  const { expenses, isLoading: expensesLoading } = useExpenses();
  const cloudExport = useCloudExport();
  const [activeTab, setActiveTab] = useState<TabId>("quick");

  if (expensesLoading || cloudExport.isLoading) {
    return <LoadingState />;
  }

  const connectedDestinations: ServiceId[] = (Object.keys(cloudExport.state.connections) as ServiceId[]).filter(
    (id) => cloudExport.state.connections[id].connected
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Export Hub</h1>
        <p className="text-sm text-slate-500">
          Export, share, sync, and schedule your expense data — all in one place.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <nav className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 lg:w-56 lg:flex-none lg:flex-col lg:overflow-visible">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors lg:shrink ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          {activeTab === "quick" && (
            <QuickExportTab expenses={expenses} onExported={cloudExport.logExport} />
          )}
          {activeTab === "email" && (
            <EmailExportTab expenses={expenses} onExported={cloudExport.logExport} />
          )}
          {activeTab === "integrations" && (
            <IntegrationsTab
              connections={cloudExport.state.connections}
              connectingService={cloudExport.connectingService}
              syncingService={cloudExport.syncingService}
              recordCount={expenses.length}
              onConnect={cloudExport.connectService}
              onDisconnect={cloudExport.disconnectService}
              onSync={(id) => cloudExport.syncNow(id, expenses.length)}
            />
          )}
          {activeTab === "schedule" && (
            <ScheduleTab
              schedule={cloudExport.state.schedule}
              connectedDestinations={connectedDestinations}
              onSave={cloudExport.saveSchedule}
              onClear={cloudExport.clearSchedule}
            />
          )}
          {activeTab === "sharing" && (
            <SharingTab expenses={expenses} onExported={cloudExport.logExport} />
          )}
          {activeTab === "history" && <HistoryTab history={cloudExport.state.history} />}
        </div>
      </div>
    </div>
  );
}
