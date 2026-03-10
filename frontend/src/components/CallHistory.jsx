import { formatDisplayDate } from "../utils/riskUtils";
import RiskBadge from "./RiskBadge.jsx";

export default function CallHistory({ calls }) {
  if (!calls?.length) {
    return <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">No call history available yet.</p>;
  }

  return (
    <ol className="relative space-y-4">
      {calls.map((call, index) => (
        <li key={call.id ?? `${call.createdAt}-${index}`} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-slate-900">{formatDisplayDate(call.createdAt)}</p>
            <RiskBadge score={call.riskScore} />
          </div>
          <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
            <p>
              <span className="font-medium text-slate-900">Risk:</span> {call.riskScore ?? 0}
            </p>
            <p>
              <span className="font-medium text-slate-900">Sentiment:</span> {call.sentiment ?? "N/A"}
            </p>
            <p>
              <span className="font-medium text-slate-900">Trajectory:</span> {call.trajectoryFlag ?? "N/A"}
            </p>
            <p>
              <span className="font-medium text-slate-900">Readmission:</span> {call.readmissionRiskProbability ?? "N/A"}%
            </p>
            <p>
              <span className="font-medium text-slate-900">Confidence:</span> {call.confidenceScore ?? "N/A"}%
            </p>
            <p>
              <span className="font-medium text-slate-900">Recovery Trend:</span> {call.recoveryTrendScore ?? "N/A"}
            </p>
          </div>
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
            <span className="font-medium text-slate-900">Summary:</span> {call.summary || "No summary available."}
          </p>
        </li>
      ))}
    </ol>
  );
}
