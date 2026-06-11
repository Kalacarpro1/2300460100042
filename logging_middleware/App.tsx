import { useState, useEffect } from "react";
import { logger } from "./logger";
import { Patient } from "./types";
import DashboardPage from "./pages/DashboardPage";
import PatientDetailPage from "./pages/PatientDetailPage";
import LogViewer from "./components/LogViewer";

type Page = "dashboard" | "patient-detail";

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  useEffect(() => {
    logger.info("page", "App: application initialised — AffordMed Patient Dashboard v1.0");
    logger.info("middleware", "App: logging middleware active, all events will be sent to evaluation service");
    logger.debug("config", "App: connected to endpoint http://10.100.200.10/evaluation-service/logs");
  }, []);

  function handleSelectPatient(patient: Patient) {
    logger.info("page", `App: navigating to detail view for patient ${patient.name}`);
    setSelectedPatient(patient);
    setPage("patient-detail");
  }

  function handleBack() {
    logger.info("page", "App: navigating back to dashboard");
    setSelectedPatient(null);
    setPage("dashboard");
  }

  return (
    <div style={styles.app}>
      {/* Sidebar / Header */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>+</span>
          <div>
            <p style={styles.logoName}>AffordMed</p>
            <p style={styles.logoSub}>Patient Dashboard</p>
          </div>
        </div>
        <nav style={styles.nav}>
          {[
            { id: "dashboard", label: "Dashboard", icon: "▦" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                logger.info("component", `App sidebar: user clicked nav item "${item.label}"`);
                setPage(item.id as Page);
                setSelectedPatient(null);
              }}
              style={{
                ...styles.navItem,
                ...(page === item.id ? styles.navActive : {}),
              }}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div style={styles.sidebarBottom}>
          <p style={styles.logLabel}>// log middleware</p>
          <div style={styles.logActive}>
            <span style={styles.greenDot} />
            <span style={{ color: "#4ade80", fontSize: "11px", fontFamily: "monospace" }}>active</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={styles.main}>
        {page === "dashboard" && (
          <DashboardPage onSelectPatient={handleSelectPatient} />
        )}
        {page === "patient-detail" && selectedPatient && (
          <PatientDetailPage patient={selectedPatient} onBack={handleBack} />
        )}
      </div>

      {/* Log stream panel */}
      <div style={styles.logPanel}>
        <LogViewer />
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    display: "grid",
    gridTemplateColumns: "200px 1fr 360px",
    height: "100vh",
    background: "#0d1117",
    color: "#e6edf3",
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    overflow: "hidden",
  },
  sidebar: {
    background: "#161b22",
    borderRight: "1px solid #21262d",
    display: "flex",
    flexDirection: "column",
    padding: "20px 0",
  },
  logo: { display: "flex", alignItems: "center", gap: "10px", padding: "0 16px 20px", borderBottom: "1px solid #21262d" },
  logoIcon: { width: 32, height: 32, background: "#1f6feb", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: "18px" },
  logoName: { color: "#e6edf3", fontWeight: 700, fontSize: "14px", margin: 0 },
  logoSub: { color: "#6b7280", fontSize: "10px", margin: 0 },
  nav: { padding: "16px 8px", flex: 1 },
  navItem: { width: "100%", display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "6px", border: "none", background: "transparent", color: "#6b7280", fontSize: "13px", cursor: "pointer", textAlign: "left" as const },
  navActive: { background: "#1f2937", color: "#e6edf3" },
  sidebarBottom: { padding: "16px", borderTop: "1px solid #21262d" },
  logLabel: { color: "#374151", fontFamily: "monospace", fontSize: "10px", margin: "0 0 6px" },
  logActive: { display: "flex", alignItems: "center", gap: "6px" },
  greenDot: { width: 8, height: 8, borderRadius: "50%", background: "#4ade80", display: "inline-block" },
  main: { overflowY: "auto" },
  logPanel: { borderLeft: "1px solid #21262d", display: "flex", flexDirection: "column", overflow: "hidden" },
};
