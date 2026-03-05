import { useState } from "react";
import { addPatient } from "../api";

export default function AddPatientForm({ refresh }) {

  const [form, setForm] = useState({
    name: "",
    phone: "",
    age: "",
    primaryDiagnosis: "",
    vulnerabilityIndex: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async (e) => {
    e.preventDefault();
    await addPatient(form);
    refresh();
  };

  return (
    <form onSubmit={submit} className="p-4 border rounded">

      <h2 className="text-lg font-bold mb-2">Add Patient</h2>

      <input name="name" placeholder="Name"
        onChange={handleChange}
        className="border p-2 w-full mb-2" />

      <input name="phone" placeholder="Phone"
        onChange={handleChange}
        className="border p-2 w-full mb-2" />

      <input name="age" placeholder="Age"
        onChange={handleChange}
        className="border p-2 w-full mb-2" />

      <input name="primaryDiagnosis" placeholder="Diagnosis"
        onChange={handleChange}
        className="border p-2 w-full mb-2" />

      <input name="vulnerabilityIndex" placeholder="Vulnerability Index"
        onChange={handleChange}
        className="border p-2 w-full mb-2" />

      <button className="bg-blue-500 text-white px-4 py-2 rounded">
        Add Patient
      </button>

    </form>
  );
}