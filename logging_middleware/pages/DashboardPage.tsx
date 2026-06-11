import { useEffect, useState } from "react";
import { logger } from "../logger";
import { usePatients, useAppointments } from "../hooks/usePatients";
import PatientCard from "../components/PatientCard";
import { Patient } from "../types";

interface Props {
  onSelectPatient: (p: Patient) => void;
}

export default function DashboardPage({ onSelectPatient }: Props) {
  const { patients, loading: pLoading, error, changeStatus } = usePatients();
  const { appointments, loading: aLoading } = useAppointments();
  const [search, setSearch] = useState("");

  useEffect(() => {
    logger.info("page", "DashboardPage: mounted and displaying patient overview");
    return () => {
      logger.trace("page", "DashboardPage: unmounted");
    };
  }, []);

  const criticalCount = patients.filter((p) => p.status === "critical").length;

  useEffect(() => {
    if (criticalCount > 0) {
      logger.warn("page", `DashboardPage: ${criticalCount} patient(s) in critical condition require attention`);
    }
  }, [criticalCount]);

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    setSearch(e.target.value);
    logger.debug("page", `DashboardPage: user searching for "${e.target.value}"`);
  }

  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.condition.toLowerCase().includes(search.toLowerCase())
  );

  if (error) {
    return (
      <div style={styles.error}>
        <p style={{ color: "#f87171", fontFamily: "monospace" }}>error loading patients: {error}</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      {/* Stats */}
      <div style={styles.stats}>
        {[
          { label: "Total Patients", value: patients.length, color: "#4fc3f7" },
          { label: "Critical",       value: criticalCount,   color: "#f87171" },
          { label: "Recovering",     value: patients.filter((p) => p.status === "recovering").length, color: "#60a5fa" },
          { label: "Appointments",   value: appointments.length, color: "#a78bfa" },
        ].map((s) => (
          <div key={s.label} style={styles.statCard}>
            <p style={{ ...styles.statValue, color: s.color }}>{s.value}</p>
            <p style={styles.statLabel}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <input
        value={search}
        onChange={handleSearch}
        placeholder="search patients by name or condition..."
        style={styles.search}
      />

      {/* Patient Grid */}
      <p style={styles.sectionLabel}>// patients ({filtered.length})</p>
      {pLoading ? (
        <div style={styles.loading}>
          <p style={{ color: "#374151", fontFamily: "monospace" }}>loading patients...</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {filtered.map((p) => (
            <PatientCard
              key={p.id}
              patient={p}
              onStatusChange={changeStatus}
              onClick={onSelectPatient}
            />
          ))}
        </div>
      )}

      {/* Appointments */}
      <p style={{ ...styles.sectionLabel, marginTop: "32px" }}>// upcoming appointments</p>
      {aLoading ? (
        <p style={{ color: "#374151", fontFamily: "monospace", fontSize: "13px" }}>loading...</p>
      ) : (
        <div style={styles.apptList}>
          {appointments.map((a) => (
            <div key={a.id} style={styles.apptRow}>
              <span style={styles.apptTime}>{a.date} {a.time}</span>
              <span style={styles.apptName}>{a.patientName}</span>
              <span style={styles.apptType}>{a.type}</span>
              <span style={styles.apptDoctor}>{a.doctor}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: "24px", overflowY: "auto", height: "100%" },
  stats: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px", marginBottom: "24px" },
  statCard: { background: "#161b22", border: "1px solid #21262d", borderRadius: "8px", padding: "16px 20px" },
  statValue: { fontSize: "28px", fontWeight: 700, fontFamily: "monospace", margin: "0 0 4px" },
  statLabel: { color: "#6b7280", fontSize: "12px", textTransform: "uppercase" as const, letterSpacing: "0.05em", margin: 0 },
  search: { width: "100%", padding: "10px 14px", background: "#161b22", border: "1px solid #2a2f3e", borderRadius: "6px", color: "#e6edf3", fontFamily: "monospace", fontSize: "13px", marginBottom: "20px", boxSizing: "border-box" as const },
  sectionLabel: { color: "#374151", fontFamily: "monospace", fontSize: "12px", margin: "0 0 12px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "16px" },
  loading: { display: "flex", justifyContent: "center", padding: "40px" },
  error: { display: "flex", justifyContent: "center", padding: "40px" },
  apptList: { background: "#161b22", border: "1px solid #21262d", borderRadius: "8px", overflow: "hidden" },
  apptRow: { display: "grid", gridTemplateColumns: "180px 1fr 1fr 1fr", gap: "16px", padding: "12px 16px", borderBottom: "1px solid #0d1117", alignItems: "center" },
  apptTime: { fontFamily: "monospace", fontSize: "12px", color: "#4fc3f7" },
  apptName: { color: "#e6edf3", fontSize: "13px" },
  apptType: { color: "#9ca3af", fontSize: "12px" },
  apptDoctor: { color: "#a78bfa", fontSize: "12px" },
};
