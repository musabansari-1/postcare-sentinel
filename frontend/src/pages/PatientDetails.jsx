import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AlertBanner from "../components/AlertBanner.jsx";
import CarePlanPanel from "../components/CarePlanPanel.jsx";
import CallHistory from "../components/CallHistory.jsx";
import RiskBadge from "../components/RiskBadge.jsx";
import TrendChart from "../components/TrendChart.jsx";
import { fetchPatientDetails, triggerManualCall } from "../api/api";
import { formatDisplayDate } from "../utils/riskUtils";

const getScheduledCalls = (patient) => {
  const now = new Date();

  return (
    patient?.schedules
      ?.filter((schedule) => new Date(schedule.scheduledFor) > now)
      .map((schedule) => schedule.scheduledFor) ?? []
  );
};

const parseRiskDrivers = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function PatientDetails() {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [calls, setCalls] = useState([]);
  const [riskTimeline, setRiskTimeline] = useState(null);
  const [carePlan, setCarePlan] = useState(null);
  const [carePlanHistory, setCarePlanHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [calling, setCalling] = useState(false);
  const [callMessage, setCallMessage] = useState("");
  const normalizedCarePlan =
    carePlan && typeof carePlan === "object"
      ? { ...carePlan, history: carePlanHistory }
      : { summary: typeof carePlan === "string" ? carePlan : "", history: carePlanHistory };

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await fetchPatientDetails(id);
        setPatient(data ?? null);
        setCalls(Array.isArray(data?.callRecords) ? data.callRecords : []);
        setRiskTimeline(data?.riskTimeline ?? null);
        setCarePlan(data?.carePlan ?? null);
        setCarePlanHistory(Array.isArray(data?.carePlanHistory) ? data.carePlanHistory : []);
      } catch (requestError) {
        setError(requestError?.response?.data?.message || "Unable to load patient details.");
      } finally {
        setLoading(false);
      }
    };
    
    loadDetails();
  }, [id]);

  const latestCall = useMemo(() => {
    if (!calls.length) return null;
    return [...calls].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
  }, [calls]);

  const hasHighRisk = useMemo(
    () => Number(latestCall?.riskScore || 0) > 75,
    [latestCall]
  );

  const scheduledCalls = useMemo(() => getScheduledCalls(patient), [patient]);
  const latestRiskDrivers = useMemo(() => parseRiskDrivers(latestCall?.riskDrivers), [latestCall]);

  const handleManualCall = async () => {
    setCallMessage("");
    setCalling(true);

    try {
      await triggerManualCall(id);
      setCallMessage("Manual call triggered successfully.");
    } catch (requestError) {
      setCallMessage(requestError?.response?.data?.message || "Manual call trigger failed.");
    } finally {
      setCalling(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading patient details...</p>;
  }

  if (error) {
    return <AlertBanner message={error} />;
  }

  if (!patient) {
    return <p className="text-sm text-slate-500">Patient not found.</p>;
  }

  return (
    <section className="space-y-6">
      <Link to="/" className="inline-flex text-sm font-medium text-blue-700 hover:text-blue-800">
        Back to Dashboard
      </Link>

      {hasHighRisk && <AlertBanner message="High readmission risk detected" />}
      {callMessage && <AlertBanner message={callMessage} />}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">{patient.name}</h1>
            <p className="text-sm text-slate-600">{patient.primaryDiagnosis}</p>
          </div>
          <div className="flex items-center gap-2">
            <RiskBadge score={latestCall?.riskScore ?? 0} />
            <button
              type="button"
              onClick={handleManualCall}
              disabled={calling}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {calling ? "Calling..." : "Trigger Manual Call"}
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Age</p>
            <p className="text-lg font-semibold text-slate-900">{patient.age ?? "N/A"}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Latest Sentiment</p>
            <p className="text-lg font-semibold capitalize text-slate-900">{latestCall?.sentiment ?? "N/A"}</p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Trajectory Flag</p>
            <p className="text-lg font-semibold capitalize text-slate-900">{latestCall?.trajectoryFlag ?? "N/A"}</p>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Readmission Probability</p>
            <p className="text-lg font-semibold text-slate-900">
              {latestCall?.readmissionRiskProbability ? `${latestCall.readmissionRiskProbability}%` : "N/A"}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Confidence Score</p>
            <p className="text-lg font-semibold text-slate-900">
              {latestCall?.confidenceScore ? `${latestCall.confidenceScore}%` : "N/A"}
            </p>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Recovery Trend</p>
            <p className="text-lg font-semibold text-slate-900">{latestCall?.recoveryTrendScore ?? "N/A"}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <TrendChart calls={calls} riskTimeline={riskTimeline} />

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Latest Risk Drivers</h2>
            <p className="mt-1 text-xs text-slate-500">Signals influencing the current risk profile</p>
            {latestRiskDrivers.length ? (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {latestRiskDrivers.map((driver) => (
                  <li key={driver} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    {driver}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-500">
                No risk drivers available from the latest call.
              </p>
            )}

            <div className="mt-4 rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Latest Clinical Summary</p>
              <p className="mt-1 text-sm text-slate-700">{latestCall?.summary || "No latest summary available yet."}</p>
            </div>
          </div>

          <CarePlanPanel carePlan={normalizedCarePlan} />

          <div>
            <h2 className="mb-3 text-lg font-semibold text-slate-900">Call History</h2>
            <CallHistory calls={calls} />
          </div>
        </div>

        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Scheduled Calls</h2>
          <p className="mt-1 text-xs text-slate-500">Upcoming AI follow-up windows</p>
          <ul className="mt-4 space-y-2">
            {scheduledCalls.map((slot) => (
              <li key={slot} className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
                {formatDisplayDate(slot)}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
