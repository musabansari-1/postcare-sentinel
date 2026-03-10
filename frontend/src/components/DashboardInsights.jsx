import { useMemo } from "react";
import { Link } from "react-router-dom";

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

const getLatestCall = (patient) => {
  const records = Array.isArray(patient?.callRecords) ? patient.callRecords : [];
  if (!records.length) return null;
  return [...records].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
};

const getRiskBand = (riskScore) => {
  if (riskScore > 75) return "High";
  if (riskScore >= 40) return "Medium";
  return "Low";
};

export default function DashboardInsights({ patients, allCallRecords }) {
  const latestCalls = useMemo(() => {
    return patients
      .map((patient) => {
        const latestCall = getLatestCall(patient);
        return latestCall ? { ...latestCall, patientId: patient.id, patientName: patient.name } : null;
      })
      .filter(Boolean);
  }, [patients]);

  const riskBandDistribution = useMemo(() => {
    const base = { High: 0, Medium: 0, Low: 0 };
    latestCalls.forEach((call) => {
      base[getRiskBand(Number(call.riskScore || 0))] += 1;
    });
    return base;
  }, [latestCalls]);

  const sentimentDistribution = useMemo(() => {
    const base = { Positive: 0, Neutral: 0, Negative: 0, Unknown: 0 };
    allCallRecords.forEach((call) => {
      const normalized = String(call.sentiment || "").toLowerCase();
      if (normalized.includes("positive")) base.Positive += 1;
      else if (normalized.includes("negative")) base.Negative += 1;
      else if (normalized.includes("neutral")) base.Neutral += 1;
      else base.Unknown += 1;
    });
    return base;
  }, [allCallRecords]);

  const topDrivers = useMemo(() => {
    const driverMap = new Map();

    latestCalls.forEach((call) => {
      parseRiskDrivers(call.riskDrivers).forEach((driver) => {
        const normalized = String(driver).trim();
        if (!normalized) return;
        driverMap.set(normalized, (driverMap.get(normalized) || 0) + 1);
      });
    });

    return [...driverMap.entries()]
      .map(([driver, count]) => ({ driver, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [latestCalls]);

  const dailyCallVolume = useMemo(() => {
    const dates = [];
    for (let i = 6; i >= 0; i -= 1) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);
      dates.push(date);
    }

    const counts = dates.map((date) => {
      const key = date.toISOString().slice(0, 10);
      return {
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        key,
        count: allCallRecords.filter((call) => new Date(call.createdAt).toISOString().slice(0, 10) === key).length,
      };
    });

    return counts;
  }, [allCallRecords]);

  const watchlist = useMemo(() => {
    return latestCalls
      .sort((a, b) => Number(b.riskScore || 0) - Number(a.riskScore || 0))
      .slice(0, 4);
  }, [latestCalls]);

  const maxDailyCalls = Math.max(...dailyCallVolume.map((item) => item.count), 1);

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Risk Distribution</h3>
          <p className="mt-1 text-xs text-slate-500">Latest call risk by patient</p>
          <div className="mt-4 space-y-3">
            {Object.entries(riskBandDistribution).map(([label, value]) => (
              <div key={label}>
                <div className="mb-1 flex items-center justify-between text-xs text-slate-600">
                  <span>{label}</span>
                  <span>{value}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className={[
                      "h-2 rounded-full",
                      label === "High" ? "bg-red-500" : label === "Medium" ? "bg-amber-500" : "bg-emerald-500",
                    ].join(" ")}
                    style={{
                      width: `${(value / Math.max(latestCalls.length, 1)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Sentiment Mix</h3>
          <p className="mt-1 text-xs text-slate-500">Across all recorded follow-up calls</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {Object.entries(sentimentDistribution).map(([label, value]) => (
              <div key={label} className="rounded-lg bg-slate-50 p-3">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="text-lg font-semibold text-slate-900">{value}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Calls Last 7 Days</h3>
          <p className="mt-1 text-xs text-slate-500">Daily follow-up completion volume</p>
          <div className="mt-4 flex h-28 items-end gap-2">
            {dailyCallVolume.map((item) => (
              <div key={item.key} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t bg-blue-500/80" style={{ height: `${(item.count / maxDailyCalls) * 100}%`, minHeight: item.count ? "8px" : "2px" }} />
                <span className="text-[10px] text-slate-500">{item.label}</span>
              </div>
            ))}
          </div>
        </article>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Top Risk Drivers</h3>
          <p className="mt-1 text-xs text-slate-500">Most common reasons in latest patient calls</p>
          {topDrivers.length ? (
            <ul className="mt-4 space-y-2">
              {topDrivers.map((item) => (
                <li key={item.driver} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <span className="text-slate-700">{item.driver}</span>
                  <span className="font-semibold text-slate-900">{item.count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-500">
              Risk driver insights will appear after webhook call records are ingested.
            </p>
          )}
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-900">Priority Watchlist</h3>
          <p className="mt-1 text-xs text-slate-500">Patients with the highest latest risk score</p>
          {watchlist.length ? (
            <ul className="mt-4 space-y-2">
              {watchlist.map((call) => (
                <li key={`${call.patientId}-${call.id}`} className="rounded-lg bg-slate-50 px-3 py-2">
                  <div className="flex items-center justify-between gap-3">
                    <Link to={`/patients/${call.patientId}`} className="text-sm font-medium text-blue-700 hover:text-blue-800">
                      {call.patientName}
                    </Link>
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                      {call.riskScore}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{call.summary || "No summary from latest call."}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-3 text-sm text-slate-500">
              No call records available for watchlist ranking yet.
            </p>
          )}
        </article>
      </div>
    </section>
  );
}
