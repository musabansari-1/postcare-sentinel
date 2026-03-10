import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPatient } from "../api/api";

const initialState = {
  name: "",
  phone: "",
  age: "",
  primaryDiagnosis: "",
};

export default function AddPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await createPatient({
        name: form.name.trim(),
        phone: form.phone.trim(),
        age: Number(form.age),
        primaryDiagnosis: form.primaryDiagnosis.trim(),
      });
      navigate("/");
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Unable to add patient.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-slate-900">Add New Patient</h1>
        <p className="mt-1 text-sm text-slate-500">Register a patient for automated AI voice follow-up monitoring.</p>

        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Name</span>
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-200 focus:ring-2"
              placeholder="John Doe"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Phone</span>
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-200 focus:ring-2"
              placeholder="+123456789"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Age</span>
            <input
              name="age"
              type="number"
              min="1"
              value={form.age}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-200 focus:ring-2"
              placeholder="65"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Diagnosis</span>
            <input
              name="primaryDiagnosis"
              value={form.primaryDiagnosis}
              onChange={onChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-200 focus:ring-2"
              placeholder="Heart Surgery"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Saving..." : "Create Patient"}
          </button>
        </form>
      </div>
    </section>
  );
}
