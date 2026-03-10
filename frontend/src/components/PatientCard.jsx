import { Link } from "react-router-dom";
import RiskBadge from "./RiskBadge.jsx";

export default function PatientCard({ patient, onManualCall, pendingCall }) {
  const latestRiskScore = patient?.callRecords?.[0]?.riskScore ?? patient?.vulnerabilityIndex ?? 0;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{patient.name}</h3>
          <p className="text-sm text-slate-600">{patient.primaryDiagnosis}</p>
        </div>
        <RiskBadge score={latestRiskScore} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-slate-50 p-3">
          <dt className="text-slate-500">Age</dt>
          <dd className="font-semibold text-slate-900">{patient.age ?? "N/A"}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <dt className="text-slate-500">Latest Risk</dt>
          <dd className="font-semibold text-slate-900">{latestRiskScore}</dd>
        </div>
      </dl>

      <div className="mt-5 flex items-center gap-2">
        <Link
          to={`/patients/${patient.id}`}
          className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          View Details
        </Link>
        <button
          type="button"
          onClick={() => onManualCall(patient.id)}
          disabled={pendingCall}
          className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendingCall ? "Calling..." : "Trigger Call"}
        </button>
      </div>
    </article>
  );
}
