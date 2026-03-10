import { formatDisplayDate } from "../utils/riskUtils";

const normalizeSeries = (values) => {
  const valid = values.filter((item) => Number.isFinite(item));
  if (!valid.length) {
    return { points: "", min: 0, max: 100, range: 100 };
  }

  const max = Math.max(...valid, 100);
  const min = Math.min(...valid, 0);
  const range = Math.max(max - min, 1);

  const points = values
    .map((value, index) => {
      const score = Number.isFinite(value) ? value : min;
      const x = (index / Math.max(values.length - 1, 1)) * 100;
      const y = 100 - ((score - min) / range) * 100;
      return `${x},${y}`;
    })
    .join(" ");

  return { points, min, max, range };
};

const buildTimelineFromCalls = (calls) => {
  const chronological = [...calls].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const points = chronological.map((call) => ({
    timestamp: call.createdAt,
    riskScore: Number(call.riskScore || 0),
  }));

  if (!points.length) {
    return { points: [], summary: null };
  }

  const firstRiskScore = points[0].riskScore;
  const latestRiskScore = points[points.length - 1].riskScore;
  const absoluteChange = latestRiskScore - firstRiskScore;
  const trendDirection = absoluteChange >= 5 ? "worsening" : absoluteChange <= -5 ? "improving" : "stable";
  const totalRisk = points.reduce((sum, point) => sum + point.riskScore, 0);

  return {
    points,
    summary: {
      totalCalls: points.length,
      trendDirection,
      latestRiskScore,
      absoluteChange,
      avgRiskScore: Number((totalRisk / points.length).toFixed(2)),
      minRiskScore: Math.min(...points.map((point) => point.riskScore)),
      maxRiskScore: Math.max(...points.map((point) => point.riskScore)),
    },
  };
};

export default function TrendChart({ calls, riskTimeline }) {
  const timeline = riskTimeline?.points?.length ? riskTimeline : buildTimelineFromCalls(calls || []);
  const points = timeline?.points ?? [];

  if (!points.length) {
    return <p className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">No risk timeline data yet.</p>;
  }

  const riskScores = points.map((point) => Number(point.riskScore || 0));
  const riskLine = normalizeSeries(riskScores);
  const summary = timeline.summary || {};
  const trendDirection = summary.trendDirection || "stable";

  const trendStyle =
    trendDirection === "worsening"
      ? "bg-red-100 text-red-700"
      : trendDirection === "improving"
        ? "bg-emerald-100 text-emerald-700"
        : "bg-slate-100 text-slate-700";

  const trendLabel =
    trendDirection === "worsening"
      ? "Deteriorating"
      : trendDirection === "improving"
        ? "Improving"
        : "Stable";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900">Patient Risk Timeline</h3>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${trendStyle}`}>{trendLabel}</span>
      </div>

      <div className="h-44 w-full rounded-lg bg-slate-50 p-2">
        <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none" role="img" aria-label="Patient risk progression chart">
          <defs>
            <linearGradient id="riskTimelineGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <polyline fill="none" stroke="#bfdbfe" strokeWidth="0.8" points="0,70 100,70" />
          <polyline fill="none" stroke="#fed7aa" strokeWidth="0.8" points="0,40 100,40" />
          <polyline fill="none" stroke="#fecaca" strokeWidth="0.8" points="0,15 100,15" />
          <polyline fill="url(#riskTimelineGradient)" stroke="none" points={`0,100 ${riskLine.points} 100,100`} />
          <polyline fill="none" stroke="#1d4ed8" strokeWidth="1.6" points={riskLine.points} />

          {riskScores.map((score, index) => {
            const x = (index / Math.max(riskScores.length - 1, 1)) * 100;
            const y = 100 - ((score - riskLine.min) / riskLine.range) * 100;
            return <circle key={`${score}-${index}`} cx={x} cy={Math.max(2, Math.min(98, y))} r="1.5" fill="#1d4ed8" />;
          })}
        </svg>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-2">
          <p className="text-[11px] text-slate-500">Latest Risk</p>
          <p className="text-sm font-semibold text-slate-900">{summary.latestRiskScore ?? "N/A"}</p>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <p className="text-[11px] text-slate-500">Change</p>
          <p className="text-sm font-semibold text-slate-900">
            {Number.isFinite(summary.absoluteChange)
              ? `${summary.absoluteChange > 0 ? "+" : ""}${summary.absoluteChange}`
              : "N/A"}
          </p>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <p className="text-[11px] text-slate-500">Average Risk</p>
          <p className="text-sm font-semibold text-slate-900">{summary.avgRiskScore ?? "N/A"}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>{formatDisplayDate(points[0]?.timestamp)}</span>
        <span>{summary.totalCalls || points.length} calls</span>
        <span>{formatDisplayDate(points[points.length - 1]?.timestamp)}</span>
      </div>
    </div>
  );
}
