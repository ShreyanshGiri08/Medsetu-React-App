import { useState } from "react";

export default function RegistrationForm({ addPatient }) {
  const [formData, setFormData] = useState({
    name: "", gender: "", age: "", city: "", doctor: "", date: "", email: "", phone: ""
  });

  const handleChange = (e) => setFormData({...formData, [e.target.id]: e.target.value});

  const handleSubmit = (e) => {
    e.preventDefault();
    addPatient(formData);
    alert(`Appointment successfully booked for ${formData.name}!`);
    setFormData({ name: "", gender: "", age: "", city: "", doctor: "", date: "", email: "", phone: "" });
  };

  return (
    <section id="register" className="register-section container my-5">
      <h2 className="section-title text-center mb-4">Book Your Appointment</h2>
      <form onSubmit={handleSubmit} className="p-4 rounded shadow">
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-control" id="name" value={formData.name} onChange={handleChange} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" id="email" value={formData.email} onChange={handleChange} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Phone</label>
            <input type="tel" className="form-control" id="phone" value={formData.phone} onChange={handleChange} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Gender</label>
            <select id="gender" className="form-select" value={formData.gender} onChange={handleChange} required>
              <option value="">Select</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Age</label>
            <input type="number" className="form-control" id="age" value={formData.age} onChange={handleChange} min="1" required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">City</label>
            <input type="text" className="form-control" id="city" value={formData.city} onChange={handleChange} required/>
          </div>
          <div className="col-md-6">
            <label className="form-label">Select Doctor</label>
            <select id="doctor" className="form-select" value={formData.doctor} onChange={handleChange} required>
              <option value="">Choose a Doctor</option>
              <option>Dr. Ananya Sharma (Cardiologist)</option>
              <option>Dr. Rakesh Mehta (Dermatologist)</option>
              <option>Dr. Priya Iyer (Orthopedic)</option>
              <option>Dr. Kiran Rao (Pediatrician)</option>
              <option>Dr. Amit Gupta (Neurologist)</option>
              <option>Dr. Sneha Kapoor (Gynecologist)</option>
              <option>Dr. Rajiv Nair (General Physician)</option>
            </select>
          </div>
          <div className="col-md-6">
            <label className="form-label">Appointment Date</label>
            <input type="date" className="form-control" id="date" value={formData.date} onChange={handleChange} required/>
          </div>
        </div>
        <div className="text-center mt-4">
          <button type="submit" className="btn btn-primary btn-lg">Submit</button>
        </div>
      </form>
    </section>
  );
}
