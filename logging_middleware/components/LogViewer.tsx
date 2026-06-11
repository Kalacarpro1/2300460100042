import { useState, useEffect } from "react";
import { subscribeToLogs } from "../logger";
import { LogEntry } from "../types";

const LEVEL_COLOR: Record<string, string> = {
  fatal: "#ff4444", error: "#f87171", warn: "#fbbf24",
  info: "#4fc3f7", debug: "#a5d6a7", trace: "#6b7280",
};

export default function LogViewer() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const unsub = subscribeToLogs(setLogs);
    return unsub;
  }, []);

  const filtered = filter === "all" ? logs : logs.filter((l) => l.level === filter);

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.dot} /><span style={styles.dot2} /><span style={styles.dot3} />
          <span style={styles.title}>log stream</span>
          <span style={styles.count}>{logs.length}</span>
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={styles.filterSelect}>
          <option value="all">all levels</option>
          {["fatal","error","warn","info","debug","trace"].map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>

      <div style={styles.scroll}>
        {filtered.length === 0 ? (
          <div style={styles.empty}>
            <p style={{ color: "#2d3748", fontFamily: "monospace", fontSize: "13px" }}>
              // no logs yet — interact with the dashboard
            </p>
          </div>
        ) : (
          filtered.map((entry, i) => (
            <div key={i} style={styles.entry}>
              <div style={styles.entryTop}>
                <span style={{ ...styles.level, color: LEVEL_COLOR[entry.level], borderColor: LEVEL_COLOR[entry.level] }}>
                  {entry.level}
                </span>
                <span style={styles.pkg}>{entry.package}</span>
                <span style={{ ...styles.status, color: entry.status === "success" ? "#4ade80" : entry.status === "pending" ? "#fbbf24" : "#f87171" }}>
                  {entry.status === "pending" ? "⟳" : entry.status === "success" ? "✓" : "✗"}
                </span>
                <span style={styles.time}>{new Date(entry.timestamp).toLocaleTimeString()}</span>
              </div>
              <p style={styles.msg}>{entry.message}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  panel: { background: "#0d1117", border: "1px solid #21262d", borderRadius: "8px", display: "flex", flexDirection: "column", height: "100%" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderBottom: "1px solid #21262d" },
  headerLeft: { display: "flex", alignItems: "center", gap: "8px" },
  dot:  { width: 10, height: 10, borderRadius: "50%", background: "#ff5f57", display: "inline-block" },
  dot2: { width: 10, height: 10, borderRadius: "50%", background: "#febc2e", display: "inline-block" },
  dot3: { width: 10, height: 10, borderRadius: "50%", background: "#28c840", display: "inline-block" },
  title: { color: "#4fc3f7", fontFamily: "monospace", fontSize: "13px", marginLeft: "4px" },
  count: { background: "#1f2937", color: "#6b7280", fontFamily: "monospace", fontSize: "11px", padding: "1px 6px", borderRadius: "10px" },
  filterSelect: { background: "#161b22", border: "1px solid #2a2f3e", color: "#6b7280", fontFamily: "monospace", fontSize: "12px", padding: "4px 8px", borderRadius: "4px" },
  scroll: { flex: 1, overflowY: "auto", padding: "8px" },
  empty: { display: "flex", alignItems: "center", justifyContent: "center", height: "200px" },
  entry: { borderBottom: "1px solid #161b22", padding: "8px 6px" },
  entryTop: { display: "flex", alignItems: "center", gap: "6px", marginBottom: "3px" },
  level: { fontFamily: "monospace", fontSize: "10px", fontWeight: 700, border: "1px solid", borderRadius: "3px", padding: "1px 5px", textTransform: "uppercase" as const },
  pkg: { fontFamily: "monospace", fontSize: "11px", color: "#34d399", background: "#0f2b20", padding: "1px 6px", borderRadius: "3px" },
  status: { fontFamily: "monospace", fontSize: "12px", fontWeight: 700 },
  time: { fontFamily: "monospace", fontSize: "10px", color: "#374151", marginLeft: "auto" },
  msg: { fontFamily: "monospace", fontSize: "12px", color: "#9ca3af", margin: 0, paddingLeft: "2px", wordBreak: "break-word" as const },
};
