import { logger } from "../logger";
import { Patient, Appointment } from "../types";

// Mock data — simulates a real API
const PATIENTS: Patient[] = [
  { id: "P001", name: "Ravi Sharma", age: 45, condition: "Hypertension", status: "stable", lastVisit: "2026-06-01" },
  { id: "P002", name: "Meena Patel", age: 62, condition: "Diabetes Type 2", status: "recovering", lastVisit: "2026-06-05" },
  { id: "P003", name: "Arjun Nair", age: 34, condition: "Asthma", status: "stable", lastVisit: "2026-05-28" },
  { id: "P004", name: "Sunita Reddy", age: 71, condition: "Cardiac Arrhythmia", status: "critical", lastVisit: "2026-06-10" },
  { id: "P005", name: "Vikram Singh", age: 55, condition: "Kidney Stones", status: "recovering", lastVisit: "2026-06-08" },
];

const APPOINTMENTS: Appointment[] = [
  { id: "A001", patientName: "Ravi Sharma",  date: "2026-06-12", time: "09:00", type: "Follow-up",        doctor: "Dr. Kapoor" },
  { id: "A002", patientName: "Meena Patel",  date: "2026-06-12", time: "10:30", type: "Blood Test Review", doctor: "Dr. Iyer" },
  { id: "A003", patientName: "Sunita Reddy", date: "2026-06-12", time: "11:00", type: "ECG",              doctor: "Dr. Kapoor" },
  { id: "A004", patientName: "Arjun Nair",   date: "2026-06-13", time: "14:00", type: "Routine Checkup",  doctor: "Dr. Mehta" },
  { id: "A005", patientName: "Vikram Singh", date: "2026-06-14", time: "15:30", type: "Ultrasound",       doctor: "Dr. Iyer" },
];

export async function fetchPatients(): Promise<Patient[]> {
  await logger.info("api", "fetchPatients: initiating request to load patient records");
  try {
    await new Promise((r) => setTimeout(r, 600)); // simulate latency
    await logger.info("api", `fetchPatients: successfully loaded ${PATIENTS.length} patient records`);
    return PATIENTS;
  } catch (err) {
    await logger.error("api", `fetchPatients: failed to load patients - ${err}`);
    throw err;
  }
}

export async function fetchPatientById(id: string): Promise<Patient | undefined> {
  await logger.debug("api", `fetchPatientById: looking up patient with id=${id}`);
  const patient = PATIENTS.find((p) => p.id === id);
  if (!patient) {
    await logger.warn("api", `fetchPatientById: no patient found for id=${id}`);
  } else {
    await logger.info("api", `fetchPatientById: found patient ${patient.name} (id=${id})`);
  }
  return patient;
}

export async function fetchAppointments(): Promise<Appointment[]> {
  await logger.info("api", "fetchAppointments: loading upcoming appointment schedule");
  try {
    await new Promise((r) => setTimeout(r, 400));
    await logger.info("api", `fetchAppointments: loaded ${APPOINTMENTS.length} appointments`);
    return APPOINTMENTS;
  } catch (err) {
    await logger.error("api", `fetchAppointments: failed to load appointments - ${err}`);
    throw err;
  }
}

export async function updatePatientStatus(id: string, status: Patient["status"]): Promise<void> {
  await logger.info("api", `updatePatientStatus: updating patient id=${id} to status=${status}`);
  const patient = PATIENTS.find((p) => p.id === id);
  if (!patient) {
    await logger.error("api", `updatePatientStatus: patient id=${id} not found, update aborted`);
    return;
  }
  patient.status = status;
  await logger.info("api", `updatePatientStatus: patient ${patient.name} status updated to ${status}`);
}
