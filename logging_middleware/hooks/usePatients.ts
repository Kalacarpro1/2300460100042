import { useState, useEffect } from "react";
import { logger } from "../logger";
import { fetchPatients, fetchAppointments, updatePatientStatus } from "../api/patients";
import { Patient, Appointment } from "../types";

export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    logger.trace("hook", "usePatients: hook mounted, beginning data fetch");
    setLoading(true);

    fetchPatients()
      .then((data) => {
        setPatients(data);
        setLoading(false);
        logger.debug("hook", `usePatients: state updated with ${data.length} patients`);
      })
      .catch((err) => {
        const msg = `usePatients: fetch failed - ${err}`;
        setError(msg);
        setLoading(false);
        logger.error("hook", msg);
      });

    return () => {
      logger.trace("hook", "usePatients: hook unmounted, cleaning up");
    };
  }, []);

  async function changeStatus(id: string, status: Patient["status"]) {
    await logger.info("hook", `usePatients: changeStatus called for id=${id}, new status=${status}`);
    await updatePatientStatus(id, status);
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
    await logger.info("hook", `usePatients: local state updated after status change for id=${id}`);
  }

  return { patients, loading, error, changeStatus };
}

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    logger.trace("hook", "useAppointments: hook mounted, fetching appointments");

    fetchAppointments()
      .then((data) => {
        setAppointments(data);
        setLoading(false);
        logger.debug("hook", `useAppointments: loaded ${data.length} appointments into state`);
      })
      .catch((err) => {
        setLoading(false);
        logger.error("hook", `useAppointments: failed to load appointments - ${err}`);
      });
  }, []);

  return { appointments, loading };
}
