import { generateId } from "./storage";
import type { Expense } from "./types";

export type ServiceId = "google-sheets" | "dropbox" | "onedrive";

export const SERVICE_LABELS: Record<ServiceId, string> = {
  "google-sheets": "Google Sheets",
  dropbox: "Dropbox",
  onedrive: "OneDrive",
};

export interface ServiceConnection {
  connected: boolean;
  lastSyncedAt: string | null;
}

export type ScheduleFrequency = "daily" | "weekly" | "monthly";
export type ScheduleDestination = ServiceId | "email";

export interface ScheduleConfig {
  enabled: boolean;
  frequency: ScheduleFrequency;
  format: "csv" | "pdf";
  destination: ScheduleDestination;
  createdAt: string;
}

export interface ExportHistoryEntry {
  id: string;
  timestamp: string;
  label: string;
  destination: string;
  format: string;
  recordCount: number;
}

export interface SharedSnapshot {
  id: string;
  createdAt: string;
  title: string;
  expenses: Expense[];
}

export interface CloudExportState {
  connections: Record<ServiceId, ServiceConnection>;
  schedule: ScheduleConfig | null;
  history: ExportHistoryEntry[];
}

const STATE_KEY = "expense-tracker:cloud-export";
const SNAPSHOTS_KEY = "expense-tracker:shared-snapshots";
const MAX_HISTORY = 50;

function defaultState(): CloudExportState {
  return {
    connections: {
      "google-sheets": { connected: false, lastSyncedAt: null },
      dropbox: { connected: false, lastSyncedAt: null },
      onedrive: { connected: false, lastSyncedAt: null },
    },
    schedule: null,
    history: [],
  };
}

export function loadCloudExportState(): CloudExportState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

export function persistCloudExportState(state: CloudExportState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
}

export function appendHistoryEntry(
  state: CloudExportState,
  entry: Omit<ExportHistoryEntry, "id" | "timestamp">
): CloudExportState {
  const full: ExportHistoryEntry = {
    ...entry,
    id: generateId(),
    timestamp: new Date().toISOString(),
  };
  return { ...state, history: [full, ...state.history].slice(0, MAX_HISTORY) };
}

function loadSnapshotMap(): Record<string, SharedSnapshot> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SNAPSHOTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function persistSnapshotMap(map: Record<string, SharedSnapshot>): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(map));
}

export function createSnapshot(title: string, expenses: Expense[]): SharedSnapshot {
  const snapshot: SharedSnapshot = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    title,
    expenses,
  };
  const map = loadSnapshotMap();
  map[snapshot.id] = snapshot;
  persistSnapshotMap(map);
  return snapshot;
}

export function listSnapshots(): SharedSnapshot[] {
  return Object.values(loadSnapshotMap()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getSnapshot(id: string): SharedSnapshot | null {
  return loadSnapshotMap()[id] ?? null;
}

export function revokeSnapshot(id: string): void {
  const map = loadSnapshotMap();
  delete map[id];
  persistSnapshotMap(map);
}
