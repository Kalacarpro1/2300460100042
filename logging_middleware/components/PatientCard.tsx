import { useEffect } from "react";
import { logger } from "../logger";
import { Patient } from "../types";

const STATUS_STYLE: Record<Patient["status"], { bg: string; color: string; label: string }> = {
  stable:     { bg: "#0f2b20", color: "#4ade80", label: "Stable" },
  recovering: { bg: "#1a2540", color: "#60a5fa", label: "Recovering" },
  critical:   { bg: "#2b0f0f", color: "#f87171", label: "Critical" },
};

interface Props {
  patient: Patient;
  onStatusChange: (id: string, status: Patient["status"]) => void;
  onClick: (patient: Patient) => void;
}

export default function PatientCard({ patient, onStatusChange, onClick }: Props) {
  useEffect(() => {
    logger.trace("component", `PatientCard mounted for patient ${patient.name} (id=${patient.id})`);
    return () => {
      logger.trace("component", `PatientCard unmounted for patient ${patient.name}`);
    };
  }, [patient.id, patient.name]);

  function handleStatusChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value as Patient["status"];
    logger.info("component", `PatientCard: status changed for ${patient.name} from ${patient.status} to ${newStatus}`);
    onStatusChange(patient.id, newStatus);
  }

  function handleClick() {
    logger.info("component", `PatientCard: user clicked on patient ${patient.name} (id=${patient.id})`);
    onClick(patient);
  }

  const s = STATUS_STYLE[patient.status];

  return (
    <div onClick={handleClick} style={styles.card}>
      <div style={styles.cardTop}>
        <div>
          <p style={styles.patientName}>{patient.name}</p>
          <p style={styles.patientId}>{patient.id} · Age {patient.age}</p>
        </div>
        <span style={{ ...styles.statusBadge, background: s.bg, color: s.color }}>
          {s.label}
        </span>
      </div>
      <p style={styles.condition}>{patient.condition}</p>
      <div style={styles.cardBottom}>
        <span style={styles.lastVisit}>Last visit: {patient.lastVisit}</span>
        <select
          value={patient.status}
          onChange={handleStatusChange}
          onClick={(e) => e.stopPropagation()}
          style={styles.select}
        >
          <option value="stable">Stable</option>
          <option value="recovering">Recovering</option>
          <option value="critical">Critical</option>
        </select>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: "#161b22", border: "1px solid #21262d", borderRadius: "8px",
    padding: "16px", cursor: "pointer", transition: "border-color 0.15s",
  },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" },
  patientName: { color: "#e6edf3", fontWeight: 600, fontSize: "15px", margin: 0 },
  patientId: { color: "#6b7280", fontSize: "12px", fontFamily: "monospace", margin: "2px 0 0" },
  statusBadge: { fontSize: "11px", fontWeight: 700, padding: "3px 8px", borderRadius: "4px", textTransform: "uppercase" as const },
  condition: { color: "#9ca3af", fontSize: "13px", margin: "0 0 12px" },
  cardBottom: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  lastVisit: { color: "#4b5563", fontSize: "11px", fontFamily: "monospace" },
  select: {
    background: "#0d1117", border: "1px solid #2a2f3e", color: "#9ca3af",
    padding: "4px 8px", borderRadius: "4px", fontSize: "12px", cursor: "pointer",
  },
};
