import { useEffect, useMemo, useState } from "react";
import AlertBanner from "../components/AlertBanner.jsx";
import DashboardInsights from "../components/DashboardInsights.jsx";
import PatientCard from "../components/PatientCard.jsx";
import { fetchPatientDetails, fetchPatients, triggerManualCall } from "../api/api";

const getLatestCall = (patient) => {
  const records = Array.isArray(patient?.callRecords) ? patient.callRecords : [];
  if (!records.length) return null;
  return [...records].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
};

export default function Dashboard() {
  const [patients, setPatients] = useState([]);
  const [patientsWithDetails, setPatientsWithDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCallId, setActiveCallId] = useState(null);
  const [manualCallMessage, setManualCallMessage] = useState("");

  const loadPatients = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchPatients();
      const basePatients = Array.isArray(data) ? data : [];
      setPatients(basePatients);

      const detailResponses = await Promise.allSettled(
        basePatients.map((patient) => fetchPatientDetails(patient.id))
      );

      const detailsById = new Map();
      detailResponses.forEach((result) => {
        if (result.status === "fulfilled" && result.value?.id) {
          detailsById.set(result.value.id, result.value);
        }
      });

      const mergedPatients = basePatients.map((patient) => {
        const details = detailsById.get(patient.id);
        return details ? { ...patient, ...details } : patient;
      });

      setPatientsWithDetails(mergedPatients);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Unable to load patients.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const highRiskCount = useMemo(() => {
    return patientsWithDetails.filter((patient) => Number(getLatestCall(patient)?.riskScore || 0) > 75).length;
  }, [patientsWithDetails]);

  const allCallRecords = useMemo(() => {
    return patientsWithDetails.flatMap((patient) =>
      Array.isArray(patient.callRecords) ? patient.callRecords.map((record) => ({ ...record, patient })) : []
    );
  }, [patientsWithDetails]);

  const avgRiskScore = useMemo(() => {
    const latestRiskScores = patientsWithDetails
      .map((patient) => Number(getLatestCall(patient)?.riskScore || 0))
      .filter((score) => Number.isFinite(score) && score > 0);

    if (!latestRiskScores.length) return 0;
    return Math.round(latestRiskScores.reduce((total, value) => total + value, 0) / latestRiskScores.length);
  }, [patientsWithDetails]);

  const handleManualCall = async (patientId) => {
    setManualCallMessage("");
    setActiveCallId(patientId);

    try {
      await triggerManualCall(patientId);
      setManualCallMessage("Manual call triggered successfully.");
    } catch (requestError) {
      setManualCallMessage(requestError?.response?.data?.message || "Manual call trigger failed.");
    } finally {
      setActiveCallId(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-sky-600 p-6 text-white shadow-lg">
        <h1 className="text-2xl font-semibold">Patient Monitoring Dashboard</h1>
        <p className="mt-1 text-sm text-blue-100">
          Monitor post-discharge risk, call insights, and recovery trajectory in one place.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-white/15 p-4">
            <p className="text-xs text-blue-100">Total Patients</p>
            <p className="text-2xl font-bold">{patientsWithDetails.length}</p>
          </div>
          <div className="rounded-xl bg-white/15 p-4">
            <p className="text-xs text-blue-100">High Risk</p>
            <p className="text-2xl font-bold">{highRiskCount}</p>
          </div>
          <div className="rounded-xl bg-white/15 p-4">
            <p className="text-xs text-blue-100">Avg Risk Score</p>
            <p className="text-2xl font-bold">{avgRiskScore || "N/A"}</p>
          </div>
        </div>
      </div>

      {manualCallMessage && <AlertBanner message={manualCallMessage} />}
      {error && <AlertBanner message={error} />}

      {!loading && <DashboardInsights patients={patientsWithDetails} allCallRecords={allCallRecords} />}

      {loading ? (
        <p className="text-sm text-slate-500">Loading patients...</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {patientsWithDetails.map((patient) => (
            <PatientCard
              key={patient.id}
              patient={patient}
              onManualCall={handleManualCall}
              pendingCall={activeCallId === patient.id}
            />
          ))}
        </div>
      )}

      {!loading && patientsWithDetails.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-500">
          No patients found. Add a patient to start post-care monitoring.
        </p>
      )}
    </section>
  );
}
