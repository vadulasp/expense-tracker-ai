"use client";

import { Cloud, FolderSync, HardDrive, Loader2, RefreshCw, Table2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/cloudExportEngine";
import {
  SERVICE_LABELS,
  type CloudExportState,
  type ServiceId,
} from "@/lib/cloudExportStore";

const SERVICE_META: Record<ServiceId, { icon: typeof Cloud; accent: string; description: string }> = {
  "google-sheets": {
    icon: Table2,
    accent: "bg-emerald-50 text-emerald-600",
    description: "Push every export into a live spreadsheet",
  },
  dropbox: {
    icon: Cloud,
    accent: "bg-blue-50 text-blue-600",
    description: "Auto-save exports into a synced Dropbox folder",
  },
  onedrive: {
    icon: HardDrive,
    accent: "bg-sky-50 text-sky-600",
    description: "Auto-save exports into a synced OneDrive folder",
  },
};

interface IntegrationsTabProps {
  connections: CloudExportState["connections"];
  connectingService: ServiceId | null;
  syncingService: ServiceId | null;
  recordCount: number;
  onConnect: (id: ServiceId) => void;
  onDisconnect: (id: ServiceId) => void;
  onSync: (id: ServiceId) => void;
}

export function IntegrationsTab({
  connections,
  connectingService,
  syncingService,
  recordCount,
  onConnect,
  onDisconnect,
  onSync,
}: IntegrationsTabProps) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <FolderSync className="h-4 w-4 text-indigo-600" />
        <h3 className="text-sm font-semibold text-slate-900">Connected Services</h3>
      </div>
      <p className="mt-1 text-sm text-slate-500">
        Connect a service once, then export or sync to it in one click.
      </p>
      <p className="mt-1 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700">
        Demo mode: connecting doesn&apos;t open a real OAuth flow — it just simulates one.
      </p>

      <div className="mt-4 space-y-3">
        {(Object.keys(SERVICE_LABELS) as ServiceId[]).map((id) => {
          const meta = SERVICE_META[id];
          const Icon = meta.icon;
          const connection = connections[id];
          const isConnecting = connectingService === id;
          const isSyncing = syncingService === id;

          return (
            <div
              key={id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3">
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${meta.accent}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-slate-900">{SERVICE_LABELS[id]}</p>
                    <span
                      className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        connection.connected
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          connection.connected ? "bg-emerald-500" : "bg-slate-400"
                        }`}
                      />
                      {connection.connected ? "Connected" : "Not connected"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{meta.description}</p>
                  {connection.connected && connection.lastSyncedAt && (
                    <p className="mt-0.5 text-xs text-slate-400">
                      Last synced {formatRelativeTime(connection.lastSyncedAt)}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                {connection.connected ? (
                  <>
                    <button
                      type="button"
                      onClick={() => onSync(id)}
                      disabled={isSyncing || recordCount === 0}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSyncing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      {isSyncing ? "Syncing..." : "Sync now"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDisconnect(id)}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100"
                    >
                      Disconnect
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => onConnect(id)}
                    disabled={isConnecting}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isConnecting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {isConnecting ? "Connecting..." : "Connect"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
