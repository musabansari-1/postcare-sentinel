import PatientCard from "./PatientCard";

export default function PatientList({ patients, select }) {

  return (
    <div className="grid grid-cols-2 gap-4">

      {patients.map(p => (
        <PatientCard
          key={p.id}
          patient={p}
          onSelect={select}
        />
      ))}

    </div>
  );

}