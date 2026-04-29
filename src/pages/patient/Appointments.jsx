import { useState, useEffect } from "react";
import api from "../patient/../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

const statusColor = { PENDING: "#f59e0b", CONFIRMED: "#10b981", COMPLETED: "#6366f1", CANCELLED: "#ef4444", NO_SHOW: "#6b7280" };
const statusBg = { PENDING: "#fef3c7", CONFIRMED: "#d1fae5", COMPLETED: "#ede9fe", CANCELLED: "#fee2e2", NO_SHOW: "#f3f4f6" };

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [filterStatus, setFilterStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = filterStatus ? `?status=${filterStatus}` : "";
      const { data } = await api.get(`/api/appointments/patient${params}`);
      setAppointments(data.data || []);
    } catch { setError("Failed to load appointments."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAppointments(); }, [filterStatus]);

  const handleCancel = async (id) => {
    if (!confirm("Cancel this appointment?")) return;
    try {
      await api.patch(`/api/appointments/${id}/cancel`);
      fetchAppointments();
    } catch (err) {
      alert(err.response?.data?.message || "Cancellation failed.");
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", margin: 0 }}>
            📅 My Appointments
          </h1>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            style={{ padding: "10px 16px", borderRadius: "8px", border: "1px solid #dee2e6",
              fontFamily: "Poppins, sans-serif" }}>
            <option value="">All Status</option>
            {["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"].map(s =>
              <option key={s} value={s}>{s}</option>
            )}
          </select>
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorCard message={error} />}

        {!loading && !error && appointments.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px", background: "white", borderRadius: "15px" }}>
            <div style={{ fontSize: "3rem" }}>📭</div>
            <p style={{ fontFamily: "Poppins, sans-serif", color: "#666", marginTop: "12px" }}>No appointments found.</p>
          </div>
        )}

        {!loading && appointments.map(a => (
          <div key={a.id} style={{ background: "white", borderRadius: "15px", padding: "24px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "16px",
            borderLeft: `5px solid ${statusColor[a.status] || "#999"}`,
            transition: "transform 0.3s" }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateX(4px)"}
            onMouseLeave={e => e.currentTarget.style.transform = ""}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "12px" }}>
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, color: "#0a5cc2", fontSize: "1.1rem" }}>
                  Dr. {a.doctor?.name}
                </div>
                <div style={{ color: "#555", fontFamily: "Poppins, sans-serif", fontSize: "0.9rem" }}>
                  {a.doctor?.specialization}
                </div>
                {a.slot && (
                  <div style={{ color: "#666", fontSize: "0.85rem", marginTop: "4px" }}>
                    📅 {a.slot.slotDate} • 🕐 {a.slot.startTime} – {a.slot.endTime}
                  </div>
                )}
                <div style={{ fontSize: "0.82rem", color: "#888", marginTop: "4px" }}>
                  {a.type === "ONLINE" ? "💻 Online" : "🏥 In-Person"}
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <span style={{ padding: "4px 14px", borderRadius: "20px",
                  background: statusBg[a.status] || "#f3f4f6",
                  color: statusColor[a.status] || "#333",
                  fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: "0.82rem" }}>
                  {a.status}
                </span>
                {["PENDING", "CONFIRMED"].includes(a.status) && (
                  <button onClick={() => handleCancel(a.id)}
                    style={{ padding: "6px 16px", background: "#fee2e2", color: "#ef4444",
                      border: "1px solid #fca5a5", borderRadius: "8px", cursor: "pointer",
                      fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: "0.82rem" }}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <Footer />
    </div>
  );
}
