export default function PatientsTable({ patients }) {
  return (
    <section className="data-section container my-5">
      <h2 className="section-title text-center mb-4">Registered Patients</h2>
      <table className="table table-striped table-bordered text-center align-middle shadow-sm">
        <thead className="table-dark">
          <tr>
            <th>Name</th>
            <th>Gender</th>
            <th>Age</th>
            <th>City</th>
            <th>Doctor</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p, idx) => (
            <tr key={idx}>
              <td>{p.name}</td>
              <td>{p.gender}</td>
              <td>{p.age}</td>
              <td>{p.city}</td>
              <td>{p.doctor}</td>
              <td>{p.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
