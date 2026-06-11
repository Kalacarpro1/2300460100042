export type Stack = "frontend";
export type Level = "fatal" | "error" | "warn" | "info" | "debug" | "trace";
export type Package =
  | "api" | "component" | "hook" | "page" | "store" | "style"
  | "auth" | "config" | "helper" | "middleware" | "util";

export interface LogEntry {
  stack: Stack;
  level: Level;
  package: Package;
  message: string;
  timestamp: string;
  status: "success" | "error" | "pending";
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  condition: string;
  status: "stable" | "critical" | "recovering";
  lastVisit: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  date: string;
  time: string;
  type: string;
  doctor: string;
}
