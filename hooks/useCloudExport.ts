"use client";

import { useCallback, useEffect, useState } from "react";
import {
  appendHistoryEntry,
  loadCloudExportState,
  persistCloudExportState,
  SERVICE_LABELS,
  type CloudExportState,
  type ExportHistoryEntry,
  type ScheduleConfig,
  type ServiceId,
} from "@/lib/cloudExportStore";
import { delay } from "@/lib/cloudExportEngine";

export function useCloudExport() {
  const [state, setState] = useState<CloudExportState>({
    connections: {
      "google-sheets": { connected: false, lastSyncedAt: null },
      dropbox: { connected: false, lastSyncedAt: null },
      onedrive: { connected: false, lastSyncedAt: null },
    },
    schedule: null,
    history: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [connectingService, setConnectingService] = useState<ServiceId | null>(null);
  const [syncingService, setSyncingService] = useState<ServiceId | null>(null);

  useEffect(() => {
    setState(loadCloudExportState());
    setIsLoading(false);
  }, []);

  const persist = useCallback((next: CloudExportState) => {
    setState(next);
    persistCloudExportState(next);
  }, []);

  const logExport = useCallback(
    (entry: Omit<ExportHistoryEntry, "id" | "timestamp">) => {
      setState((prev) => {
        const next = appendHistoryEntry(prev, entry);
        persistCloudExportState(next);
        return next;
      });
    },
    []
  );

  const connectService = useCallback(
    async (id: ServiceId) => {
      setConnectingService(id);
      await delay(900);
      setState((prev) => {
        const next: CloudExportState = {
          ...prev,
          connections: {
            ...prev.connections,
            [id]: { connected: true, lastSyncedAt: new Date().toISOString() },
          },
        };
        persistCloudExportState(next);
        return next;
      });
      setConnectingService(null);
    },
    []
  );

  const disconnectService = useCallback(
    (id: ServiceId) => {
      persist({
        ...state,
        connections: { ...state.connections, [id]: { connected: false, lastSyncedAt: null } },
      });
    },
    [persist, state]
  );

  const syncNow = useCallback(
    async (id: ServiceId, recordCount: number) => {
      setSyncingService(id);
      await delay(700);
      setState((prev) => {
        const next: CloudExportState = {
          ...prev,
          connections: {
            ...prev.connections,
            [id]: { connected: true, lastSyncedAt: new Date().toISOString() },
          },
        };
        persistCloudExportState(next);
        return next;
      });
      setSyncingService(null);
      logExport({
        label: "Manual sync",
        destination: SERVICE_LABELS[id],
        format: "sheet",
        recordCount,
      });
    },
    [logExport]
  );

  const saveSchedule = useCallback(
    (config: ScheduleConfig) => {
      persist({ ...state, schedule: config });
    },
    [persist, state]
  );

  const clearSchedule = useCallback(() => {
    persist({ ...state, schedule: null });
  }, [persist, state]);

  return {
    state,
    isLoading,
    connectingService,
    syncingService,
    connectService,
    disconnectService,
    syncNow,
    saveSchedule,
    clearSchedule,
    logExport,
  };
}
