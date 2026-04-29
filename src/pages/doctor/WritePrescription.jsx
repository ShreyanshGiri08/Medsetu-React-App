import { useState, useEffect } from "react";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

export default function WritePrescription() {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [form, setForm] = useState({ patientId: "", appointmentId: "", notes: "" });
  const [medicines, setMedicines] = useState([{ medicineName: "", dosage: "", frequency: "", duration: "" }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // Load today's appointments to pick from
  useEffect(() => {
    api.get("/api/appointments/doctor")
      .then(({ data }) => setAppointments(data.data?.filter(a => a.status !== "CANCELLED") || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const addMedicine = () => setMedicines(m => [...m, { medicineName: "", dosage: "", frequency: "", duration: "" }]);
  const removeMedicine = (i) => setMedicines(m => m.filter((_, idx) => idx !== i));
  const updateMedicine = (i, field, val) => setMedicines(m => m.map((med, idx) => idx === i ? { ...med, [field]: val } : med));

  const handleAppointmentSelect = (e) => {
    const apptId = e.target.value;
    const appt = appointments.find(a => String(a.id) === apptId);
    setForm(f => ({ ...f, appointmentId: apptId, patientId: appt?.patient?.id || "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patientId) { setError("Please select an appointment or enter a patient ID."); return; }
    if (medicines.some(m => !m.medicineName.trim())) { setError("All medicines need a name."); return; }
    setSubmitting(true); setError("");
    try {
      await api.post("/api/prescriptions", {
        patientId: form.patientId,
        appointmentId: form.appointmentId || null,
        notes: form.notes,
        medicines,
      });
      navigate("/doctor/dashboard", { state: { msg: "Prescription created!" } });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create prescription.");
    } finally { setSubmitting(false); }
  };

  const inputStyle = {
    width: "100%", padding: "10px 14px", borderRadius: "8px", border: "1px solid #dee2e6",
    fontFamily: "Poppins, sans-serif", fontSize: "0.9rem", boxSizing: "border-box",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "860px", margin: "0 auto", padding: "40px 20px" }}>
        <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", marginBottom: "28px" }}>
          Write Prescription
        </h1>

        {error && <ErrorCard message={error} />}

        {loading ? <LoadingSpinner /> : (
          <form onSubmit={handleSubmit}>
            {/* Appointment Selection */}
            <div style={{ background: "white", borderRadius: "15px", padding: "28px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "24px" }}>
              <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
                👤 Patient & Appointment
              </h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                    marginBottom: "6px", fontSize: "0.9rem" }}>Link to Appointment (optional)</label>
                  <select value={form.appointmentId} onChange={handleAppointmentSelect} style={inputStyle}>
                    <option value="">— Select appointment —</option>
                    {appointments.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.patient?.name} • {a.slot?.slotDate || "Unscheduled"}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                    marginBottom: "6px", fontSize: "0.9rem" }}>Patient User ID *</label>
                  <input value={form.patientId} onChange={e => setForm(f => ({ ...f, patientId: e.target.value }))}
                    placeholder="Auto-filled from appointment, or enter manually" style={inputStyle} required />
                </div>
              </div>
            </div>

            {/* Medicines */}
            <div style={{ background: "white", borderRadius: "15px", padding: "28px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "24px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, margin: 0 }}>
                  Medicines
                </h3>
                <button type="button" onClick={addMedicine}
                  style={{ padding: "8px 18px", background: "#e8f4fd", color: "#0a5cc2",
                    border: "1px solid #caf0f8", borderRadius: "8px", cursor: "pointer",
                    fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: "0.88rem" }}>
                  + Add Medicine
                </button>
              </div>

              {medicines.map((med, i) => (
                <div key={i} style={{ background: "#f8fbff", borderRadius: "12px", padding: "18px",
                  marginBottom: "14px", border: "1px solid #e8f4fd" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: "12px", alignItems: "end" }}>
                    {[
                      { field: "medicineName", label: "Medicine Name *", placeholder: "e.g. Paracetamol" },
                      { field: "dosage", label: "Dosage", placeholder: "e.g. 500mg" },
                      { field: "frequency", label: "Frequency", placeholder: "e.g. Twice daily" },
                      { field: "duration", label: "Duration", placeholder: "e.g. 7 days" },
                    ].map(({ field, label, placeholder }) => (
                      <div key={field}>
                        <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontSize: "0.8rem",
                          fontWeight: 500, color: "#555", marginBottom: "4px" }}>{label}</label>
                        <input value={med[field]} onChange={e => updateMedicine(i, field, e.target.value)}
                          placeholder={placeholder} style={inputStyle} />
                      </div>
                    ))}
                    <div>
                      {medicines.length > 1 && (
                        <button type="button" onClick={() => removeMedicine(i)}
                          style={{ padding: "10px 12px", background: "#fee2e2", color: "#ef4444",
                            border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "1rem" }}>
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Notes */}
            <div style={{ background: "white", borderRadius: "15px", padding: "28px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "24px" }}>
              <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "16px" }}>
                Additional Notes
              </h3>
              <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                rows={4} placeholder="Follow-up instructions, dietary advice, etc."
                style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #dee2e6",
                  fontFamily: "Poppins, sans-serif", resize: "none", boxSizing: "border-box" }} />
            </div>

            <button type="submit" disabled={submitting}
              style={{ width: "100%", padding: "16px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                color: "white", border: "none", borderRadius: "10px", cursor: submitting ? "not-allowed" : "pointer",
                fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "1.05rem",
                opacity: submitting ? 0.8 : 1 }}>
              {submitting ? "Creating Prescription..." : "Create Prescription"}
            </button>
          </form>
        )}
      </div>
      <Footer />
    </div>
  );
}
