import { Stack, Level, Package, LogEntry } from "../types";

const API_URL = "http://10.100.200.10/evaluation-service/logs";

// Internal log history for the UI display
const logHistory: LogEntry[] = [];
type LogListener = (logs: LogEntry[]) => void;
const listeners: LogListener[] = [];

function notifyListeners() {
  listeners.forEach((fn) => fn([...logHistory]));
}

export function subscribeToLogs(fn: LogListener) {
  listeners.push(fn);
  fn([...logHistory]);
  return () => {
    const idx = listeners.indexOf(fn);
    if (idx > -1) listeners.splice(idx, 1);
  };
}

// Validate package is allowed for frontend stack
const FRONTEND_PACKAGES = [
  "api", "component", "hook", "page", "store", "style",
  "auth", "config", "helper", "middleware", "util",
];

function isValidPackage(pkg: string): boolean {
  return FRONTEND_PACKAGES.includes(pkg);
}

// ─── Core log() function ────────────────────────────────────────────────────
export async function log(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string
): Promise<void> {
  const timestamp = new Date().toISOString();

  if (!isValidPackage(pkg)) {
    const errEntry: LogEntry = {
      stack, level, package: pkg, message,
      timestamp, status: "error",
    };
    logHistory.unshift(errEntry);
    notifyListeners();
    return;
  }

  // Optimistically add as pending
  const entry: LogEntry = {
    stack, level, package: pkg, message,
    timestamp, status: "pending",
  };
  logHistory.unshift(entry);
  notifyListeners();

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stack, level, package: pkg, message }),
    });
    entry.status = response.ok ? "success" : "error";
  } catch {
    entry.status = "error";
  }

  notifyListeners();
}

// ─── Convenience helpers ─────────────────────────────────────────────────────
export const logger = {
  fatal: (pkg: Package, msg: string) => log("frontend", "fatal", pkg, msg),
  error: (pkg: Package, msg: string) => log("frontend", "error", pkg, msg),
  warn:  (pkg: Package, msg: string) => log("frontend", "warn",  pkg, msg),
  info:  (pkg: Package, msg: string) => log("frontend", "info",  pkg, msg),
  debug: (pkg: Package, msg: string) => log("frontend", "debug", pkg, msg),
  trace: (pkg: Package, msg: string) => log("frontend", "trace", pkg, msg),
};
