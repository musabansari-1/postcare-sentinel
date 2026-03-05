export default function PatientDashboard({ data }) {

  if (!data) return null;

  return (
    <div className="p-4 border rounded mt-4">

      <h2 className="text-xl font-bold mb-4">
        Patient Monitoring
      </h2>

      <p>Risk Score: {data.latestCall?.riskScore}</p>
      <p>Readmission Probability: {data.latestCall?.readmissionRiskProbability}</p>
      <p>Sentiment: {data.latestCall?.sentiment}</p>
      <p>Recovery Trend: {data.latestCall?.recoveryTrendScore}</p>

      <h3 className="font-bold mt-4">Call History</h3>

      {data.calls.map(call => (
        <div key={call.id} className="border p-2 mt-2">

          <p>Risk Score: {call.riskScore}</p>
          <p>Summary: {call.summary}</p>

        </div>
      ))}

    </div>
  );

}