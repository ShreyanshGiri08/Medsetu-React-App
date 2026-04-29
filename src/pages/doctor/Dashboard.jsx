import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const { data } = await api.get(`/api/appointments/doctor?date=${today}`);
        setAppointments(data.data || []);
      } catch {
        setError("Failed to load dashboard.");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const pending = appointments.filter(a => a.status === "PENDING");
  const statusColor = { PENDING: "#f59e0b", CONFIRMED: "#10b981", COMPLETED: "#6366f1", CANCELLED: "#ef4444" };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", fontSize: "2rem", margin: 0 }}>
            Dr. {user?.name} 🩺
          </h1>
          <p style={{ color: "#004f7a", fontFamily: "Poppins, sans-serif", marginTop: "6px" }}>
            Today's schedule — {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorCard message={error} />}

        {!loading && !error && (
          <>
            {/* Quick Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "32px" }}>
              {[
                { icon: "📋", label: "Today's Appointments", value: appointments.length, color: "#0a5cc2" },
                { icon: "⏳", label: "Pending Requests", value: pending.length, color: "#f59e0b" },
              ].map((s, i) => (
                <div key={i} style={{ background: "white", borderRadius: "15px", padding: "24px",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)", textAlign: "center" }}>
                  <div style={{ fontSize: "2rem" }}>{s.icon}</div>
                  <div style={{ fontSize: "2rem", fontWeight: 700, color: s.color, fontFamily: "Poppins, sans-serif" }}>{s.value}</div>
                  <div style={{ color: "#666", fontFamily: "Poppins, sans-serif", fontSize: "0.9rem" }}>{s.label}</div>
                </div>
              ))}
              <Link to="/doctor/prescriptions/new" style={{ textDecoration: "none" }}>
                <div style={{ background: "linear-gradient(135deg, #0a5cc2, #0077b6)", borderRadius: "15px",
                  padding: "24px", textAlign: "center", cursor: "pointer",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)", transition: "transform 0.3s" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateY(-8px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = ""}>
                  <div style={{ fontSize: "2rem" }}>✍️</div>
                  <div style={{ fontSize: "1rem", fontWeight: 700, color: "white", fontFamily: "Poppins, sans-serif", marginTop: "8px" }}>
                    Write Prescription
                  </div>
                </div>
              </Link>
              <Link to="/doctor/slots" style={{ textDecoration: "none" }}>
                <div style={{ background: "linear-gradient(135deg, #00b4d8, #48cae4)", borderRadius: "15px",
                  padding: "24px", textAlign: "center", cursor: "pointer",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)", transition: "transform 0.3s" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateY(-8px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = ""}>
                  <div style={{ fontSize: "2rem" }}>🗓️</div>
                  <div style={{ fontSize: "1rem", fontWeight: 700, color: "white", fontFamily: "Poppins, sans-serif", marginTop: "8px" }}>
                    Manage Slots
                  </div>
                </div>
              </Link>
            </div>

            {/* Today's Timeline */}
            <div style={{ background: "white", borderRadius: "15px", padding: "28px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
              <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "24px" }}>
                📅 Today's Schedule
              </h3>
              {appointments.length === 0 ? (
                <p style={{ color: "#999", fontFamily: "Poppins, sans-serif" }}>No appointments scheduled for today.</p>
              ) : (
                <div style={{ position: "relative", paddingLeft: "24px" }}>
                  {appointments.map((a, i) => (
                    <div key={a.id} style={{ display: "flex", alignItems: "flex-start", marginBottom: "20px", gap: "16px" }}>
                      <div style={{ minWidth: "80px", textAlign: "right", fontFamily: "Poppins, sans-serif",
                        fontSize: "0.85rem", color: "#0077b6", fontWeight: 600 }}>
                        {a.slot?.startTime || "—"}
                      </div>
                      <div style={{ width: "10px", height: "10px", borderRadius: "50%",
                        background: statusColor[a.status] || "#999", marginTop: "5px", flexShrink: 0 }} />
                      <div style={{ background: "#f0f8ff", borderRadius: "10px", padding: "12px 16px", flex: 1 }}>
                        <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600, color: "#333" }}>
                          {a.patient?.name}
                        </div>
                        <div style={{ color: "#666", fontSize: "0.85rem", fontFamily: "Poppins, sans-serif" }}>
                          {a.type} • {a.slot?.endTime}
                        </div>
                        <span style={{ display: "inline-block", marginTop: "6px", padding: "2px 10px",
                          borderRadius: "20px", background: statusColor[a.status] || "#999",
                          color: "white", fontSize: "0.75rem", fontFamily: "Poppins, sans-serif" }}>
                          {a.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
