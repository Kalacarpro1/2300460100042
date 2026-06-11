import { useEffect } from "react";
import { logger } from "../logger";
import { Patient } from "../types";

interface Props {
  patient: Patient;
  onBack: () => void;
}

export default function PatientDetailPage({ patient, onBack }: Props) {
  useEffect(() => {
    logger.info("page", `PatientDetailPage: opened detail view for patient ${patient.name} (id=${patient.id}, condition=${patient.condition})`);
    return () => {
      logger.trace("page", `PatientDetailPage: closed detail view for patient ${patient.name}`);
    };
  }, [patient.id, patient.name, patient.condition]);

  function handleBack() {
    logger.info("page", `PatientDetailPage: user navigated back from patient ${patient.name}`);
    onBack();
  }

  const statusColor = patient.status === "critical" ? "#f87171" : patient.status === "recovering" ? "#60a5fa" : "#4ade80";

  return (
    <div style={styles.page}>
      <button onClick={handleBack} style={styles.backBtn}>← back to dashboard</button>

      <div style={styles.card}>
        <div style={styles.header}>
          <div>
            <h2 style={styles.name}>{patient.name}</h2>
            <p style={styles.meta}>{patient.id} · Age {patient.age}</p>
          </div>
          <span style={{ ...styles.status, color: statusColor, borderColor: statusColor }}>
            {patient.status.toUpperCase()}
          </span>
        </div>

        <div style={styles.grid}>
          {[
            { label: "Condition",   value: patient.condition },
            { label: "Status",      value: patient.status },
            { label: "Last Visit",  value: patient.lastVisit },
            { label: "Patient ID",  value: patient.id },
          ].map((row) => (
            <div key={row.label} style={styles.field}>
              <p style={styles.fieldLabel}>{row.label}</p>
              <p style={styles.fieldValue}>{row.value}</p>
            </div>
          ))}
        </div>

        <div style={styles.logNote}>
          <p style={{ fontFamily: "monospace", fontSize: "12px", color: "#374151", margin: 0 }}>
            // page load logged via logger.info("page", ...) — check log stream →
          </p>
        </div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { padding: "24px", overflowY: "auto" },
  backBtn: { background: "transparent", border: "1px solid #2a2f3e", color: "#6b7280", fontFamily: "monospace", fontSize: "13px", padding: "8px 16px", borderRadius: "6px", cursor: "pointer", marginBottom: "24px" },
  card: { background: "#161b22", border: "1px solid #21262d", borderRadius: "8px", padding: "28px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px" },
  name: { color: "#e6edf3", fontSize: "22px", fontWeight: 700, margin: 0 },
  meta: { color: "#6b7280", fontFamily: "monospace", fontSize: "12px", margin: "4px 0 0" },
  status: { border: "1px solid", borderRadius: "4px", padding: "4px 12px", fontFamily: "monospace", fontSize: "12px", fontWeight: 700 },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "24px" },
  field: { background: "#0d1117", borderRadius: "6px", padding: "14px 16px" },
  fieldLabel: { color: "#4b5563", fontSize: "11px", textTransform: "uppercase" as const, letterSpacing: "0.05em", margin: "0 0 6px" },
  fieldValue: { color: "#e6edf3", fontSize: "15px", fontWeight: 500, margin: 0 },
  logNote: { background: "#0d1117", borderRadius: "6px", padding: "12px 16px" },
};
