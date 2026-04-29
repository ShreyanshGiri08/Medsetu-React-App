import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorCard from "../components/ErrorCard";

const primaryBlue = "#0a5cc2";

export default function BookAppointment() {
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get("doctorId");

  const [specializations, setSpecializations] = useState([]);
  const [selectedSpec, setSelectedSpec] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [appointmentType, setAppointmentType] = useState("OFFLINE");
  const [loading, setLoading] = useState(false);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedSpec) params.set("specialization", selectedSpec);
        const { data } = await api.get(`/api/doctors?${params.toString()}&size=50`);
        const list = data.data?.content || [];
        setDoctors(list);

        const specs = [...new Set(list.map(d => d.specialization).filter(Boolean))];
        setSpecializations(specs);

        if (preselectedDoctorId) {
          const preselected = list.find(d => String(d.id) === preselectedDoctorId);
          if (preselected) setSelectedDoctor(preselected);
        }
      } catch { setError("Failed to load doctors."); }
      finally { setLoading(false); }
    };
    fetchDoctors();
  }, [selectedSpec]);

  useEffect(() => {
    if (!selectedDoctor || !selectedDate) return;
    const fetchSlots = async () => {
      setSlotsLoading(true);
      try {
        const { data } = await api.get(`/api/slots/available?doctorId=${selectedDoctor.id}&date=${selectedDate}`);
        setSlots(data.data || []);
      } catch { setSlots([]); }
      finally { setSlotsLoading(false); }
    };
    fetchSlots();
  }, [selectedDoctor, selectedDate]);

  const handleBook = async () => {
    if (!selectedDoctor || !selectedSlot) {
      setError("Please select a doctor and a time slot.");
      return;
    }
    setLoading(true); setError("");
    try {
      await api.post("/api/appointments", {
        doctorId: selectedDoctor.id,
        slotId: selectedSlot.id,
        type: appointmentType,
      });
      setSuccess("Appointment booked successfully! 🎉");
      setTimeout(() => navigate("/patient/appointments"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "40px 20px" }}>
        <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", marginBottom: "8px" }}>
          📋 Book an Appointment
        </h1>

        {error && <ErrorCard message={error} />}
        {success && <div style={{ background: "#d1fae5", border: "1px solid #6ee7b7", borderRadius: "12px",
          padding: "16px", marginBottom: "20px", color: "#065f46", fontFamily: "Poppins, sans-serif",
          textAlign: "center", fontWeight: 600 }}>{success}</div>}

        {/* Filter */}
        <div style={{ background: "white", borderRadius: "15px", padding: "20px", marginBottom: "24px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
          <label style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500, color: "#333", marginRight: "12px" }}>
            Filter by Specialization:
          </label>
          <select value={selectedSpec} onChange={e => setSelectedSpec(e.target.value)}
            style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid #dee2e6",
              fontFamily: "Poppins, sans-serif", minWidth: "200px" }}>
            <option value="">All Specializations</option>
            {specializations.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Doctor Cards */}
        {loading ? <LoadingSpinner /> : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "20px", marginBottom: "32px" }}>
            {doctors.map(doc => (
              <div key={doc.id} onClick={() => setSelectedDoctor(doc)}
                style={{ background: "white", borderRadius: "15px", padding: "20px",
                  boxShadow: selectedDoctor?.id === doc.id
                    ? "0 0 0 3px #0a5cc2, 0 4px 20px rgba(0,0,0,0.15)"
                    : "0 2px 10px rgba(0,0,0,0.1)",
                  cursor: "pointer", transition: "all 0.3s", transform: selectedDoctor?.id === doc.id ? "translateY(-4px)" : "" }}>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, color: primaryBlue, fontSize: "1.1rem" }}>
                  Dr. {doc.name}
                </div>
                <div style={{ color: "#555", fontFamily: "Poppins, sans-serif", fontSize: "0.9rem", marginTop: "4px" }}>
                  {doc.specialization}
                </div>
                <div style={{ color: "#777", fontSize: "0.82rem", marginTop: "4px" }}>
                  {doc.experienceYears} yrs exp • {doc.hospitalName}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "12px" }}>
                  <span style={{ color: "#f59e0b", fontWeight: 700 }}>
                    {"★".repeat(Math.round(doc.avgRating || 0))}{"☆".repeat(5 - Math.round(doc.avgRating || 0))}
                    {" "}{Number(doc.avgRating || 0).toFixed(1)}
                  </span>
                  <span style={{ fontWeight: 700, color: "#10b981", fontFamily: "Poppins, sans-serif" }}>
                    ₹{doc.consultationFees}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Date & Slot Picker */}
        {selectedDoctor && (
          <div style={{ background: "white", borderRadius: "15px", padding: "28px", marginBottom: "24px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
            <h3 style={{ fontFamily: "Poppins, sans-serif", color: primaryBlue, fontWeight: 700, marginBottom: "16px" }}>
              Available Slots for Dr. {selectedDoctor.name}
            </h3>
            <input type="date" value={selectedDate} min={new Date().toISOString().split("T")[0]}
              onChange={e => { setSelectedDate(e.target.value); setSelectedSlot(null); }}
              style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid #dee2e6",
                fontFamily: "Poppins, sans-serif", marginBottom: "20px", fontSize: "0.95rem" }} />

            {slotsLoading ? <LoadingSpinner message="Loading slots..." /> : (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
                {slots.length === 0 && selectedDate && (
                  <p style={{ color: "#999", fontFamily: "Poppins, sans-serif" }}>No available slots for this date.</p>
                )}
                {slots.map(slot => (
                  <button key={slot.id} onClick={() => setSelectedSlot(slot)}
                    style={{ padding: "10px 20px", borderRadius: "20px", cursor: "pointer",
                      fontFamily: "Poppins, sans-serif", fontWeight: 500, transition: "all 0.3s",
                      background: selectedSlot?.id === slot.id ? primaryBlue : "#e8f4fd",
                      color: selectedSlot?.id === slot.id ? "white" : primaryBlue,
                      border: `2px solid ${selectedSlot?.id === slot.id ? primaryBlue : "#caf0f8"}` }}>
                    {slot.startTime} – {slot.endTime}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Confirm Booking */}
        {selectedDoctor && selectedSlot && (
          <div style={{ background: "white", borderRadius: "15px", padding: "28px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
            <h3 style={{ fontFamily: "Poppins, sans-serif", color: primaryBlue, fontWeight: 700, marginBottom: "16px" }}>
              Confirm Booking
            </h3>
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "8px" }}>
                Appointment Type
              </label>
              <div style={{ display: "flex", gap: "12px" }}>
                {["ONLINE", "OFFLINE"].map(type => (
                  <button key={type} onClick={() => setAppointmentType(type)}
                    style={{ padding: "10px 24px", borderRadius: "8px", cursor: "pointer",
                      fontFamily: "Poppins, sans-serif", fontWeight: 600, transition: "all 0.3s",
                      background: appointmentType === type ? primaryBlue : "#f0f8ff",
                      color: appointmentType === type ? "white" : primaryBlue,
                      border: `2px solid ${appointmentType === type ? primaryBlue : "#dee2e6"}` }}>
                    {type === "ONLINE" ? "💻 Online" : "🏥 In-Person"}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ background: "#f0f8ff", borderRadius: "10px", padding: "16px", marginBottom: "20px" }}>
              <p style={{ margin: "4px 0", fontFamily: "Poppins, sans-serif", color: "#333" }}>
                <strong>Doctor:</strong> Dr. {selectedDoctor.name} ({selectedDoctor.specialization})
              </p>
              <p style={{ margin: "4px 0", fontFamily: "Poppins, sans-serif", color: "#333" }}>
                <strong>Date:</strong> {selectedDate}
              </p>
              <p style={{ margin: "4px 0", fontFamily: "Poppins, sans-serif", color: "#333" }}>
                <strong>Time:</strong> {selectedSlot.startTime} – {selectedSlot.endTime}
              </p>
              <p style={{ margin: "4px 0", fontFamily: "Poppins, sans-serif", color: "#333" }}>
                <strong>Type:</strong> {appointmentType}
              </p>
              <p style={{ margin: "4px 0", fontFamily: "Poppins, sans-serif", fontWeight: 700, color: "#10b981" }}>
                <strong>Fees:</strong> ₹{selectedDoctor.consultationFees}
              </p>
            </div>
            <button onClick={handleBook} disabled={loading}
              style={{ width: "100%", padding: "14px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                color: "white", border: "none", borderRadius: "10px", cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "1rem" }}>
              {loading ? "Booking..." : "✅ Confirm Appointment"}
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
