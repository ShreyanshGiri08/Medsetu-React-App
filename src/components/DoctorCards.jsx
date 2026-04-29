export default function DoctorCards() {
  const doctors = [
    { name: "Dr. Ananya Sharma",  specialization: "Cardiologist — 10+ years experience",    img: "doctor1.jpeg" },
    { name: "Dr. Rakesh Mehta",   specialization: "Dermatologist — Skin & Hair Expert",      img: "doctor2.jpeg" },
    { name: "Dr. Priya Iyer",     specialization: "Orthopedic Surgeon",                      img: "doctor3.jpeg" },
    { name: "Dr. Kiran Rao",      specialization: "Pediatrician",                            img: "doctor4.jpg"  },
    { name: "Dr. Amit Gupta",     specialization: "Neurologist",                             img: "doctor5.jpeg" },
    { name: "Dr. Sneha Kapoor",   specialization: "Gynecologist",                            img: "doctor6.jpeg" },
    { name: "Dr. Rajiv Nair",     specialization: "General Physician",                       img: "doctor7.jpeg" },
  ];

  return (
    <section className="cards-section container my-5">
      <h2 className="section-title text-center mb-4">Our Top Specialists</h2>
      <div className="row g-4">
        {doctors.map((d, idx) => (
          <div className="col-md-3 col-sm-6" key={idx}>
            <div className="card doctor-card h-100">
              <img src={d.img} className="card-img-top" alt={d.name} />
              <div className="card-body text-center">
                <h5 className="card-title">{d.name}</h5>
                <p className="card-text">{d.specialization}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
