const priorityStyles = {
  Critical: "bg-red-100 text-red-700 ring-red-200",
  High: "bg-orange-100 text-orange-700 ring-orange-200",
  Medium: "bg-amber-100 text-amber-700 ring-amber-200",
  Low: "bg-emerald-100 text-emerald-700 ring-emerald-200",
};

function getPriorityStyle(priority) {
  return priorityStyles[priority] || "bg-slate-100 text-slate-700 ring-slate-200";
}

export default function CarePlanPanel({ carePlan }) {
  const summaryText =
    carePlan?.summary || carePlan?.plan || (typeof carePlan === "string" ? carePlan : "");
  const recommendations = Array.isArray(carePlan?.recommendations) ? carePlan.recommendations : [];
  const history = Array.isArray(carePlan?.history) ? carePlan.history : [];

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Care Plan Recommendations</h2>
      <p className="mt-1 text-xs text-slate-500">Latest plan plus historical plans generated after calls</p>

      <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
        {summaryText || "No care-plan summary available."}
      </p>

      {!recommendations.length ? (
        <></>
      ) : (
        <ul className="mt-4 space-y-3">
          {recommendations.map((item) => (
            <li key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${getPriorityStyle(item.priority)}`}>
                  {item.priority}
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-700">{item.description}</p>

              <div className="mt-2 grid gap-2 text-xs text-slate-600 sm:grid-cols-3">
                <p>
                  <span className="font-semibold text-slate-800">Owner:</span> {item.owner || "Care Team"}
                </p>
                <p>
                  <span className="font-semibold text-slate-800">Window:</span>{" "}
                  {Number.isFinite(item.targetWindowHours) ? `${item.targetWindowHours}h` : "N/A"}
                </p>
                <p>
                  <span className="font-semibold text-slate-800">Category:</span> {item.category || "General"}
                </p>
              </div>

              <p className="mt-2 text-xs text-slate-500">{item.reason}</p>
            </li>
          ))}
        </ul>
      )}

      {history.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-slate-900">Previous Plans</h3>
          <ul className="mt-2 space-y-2">
            {history.map((item) => (
              <li key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-sm text-slate-700">{item.summary || item.plan}</p>
                {item.generatedAt && (
                  <p className="mt-1 text-xs text-slate-500">
                    Generated: {new Date(item.generatedAt).toLocaleString("en-US")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
