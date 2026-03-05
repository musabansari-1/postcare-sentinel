export default function PatientCard({ patient, onSelect }) {

  return (
    <div
      onClick={() => onSelect(patient)}
      className="border p-4 rounded cursor-pointer hover:bg-gray-100"
    >
      <h3 className="font-bold">{patient.name}</h3>
      <p>Age: {patient.age}</p>
      <p>Diagnosis: {patient.primaryDiagnosis}</p>
      <p>Vulnerability Index: {patient.vulnerabilityIndex}</p>
    </div>
  );

}