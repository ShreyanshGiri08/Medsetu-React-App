import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

const cardBg = "white";
const primaryBlue = "#0a5cc2";
const gradientNav = "linear-gradient(90deg, #001f3f, #004f7a, #0077b6)";

function StatCard({ icon, label, value, color, link }) {
  return (
    <Link to={link || "#"} style={{ textDecoration: "none" }}>
      <div style={{
        background: cardBg, borderRadius: "15px", padding: "24px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)", textAlign: "center",
        transition: "transform 0.3s ease, box-shadow 0.3s ease", cursor: "pointer"
      }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-8px)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.15)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 10px rgba(0,0,0,0.1)"; }}>
        <div style={{ fontSize: "2rem", marginBottom: "8px" }}>{icon}</div>
        <div style={{ fontSize: "2rem", fontWeight: 700, color: color || primaryBlue, fontFamily: "Poppins, sans-serif" }}>{value}</div>
        <div style={{ color: "#666", fontFamily: "Poppins, sans-serif", fontSize: "0.9rem", marginTop: "4px" }}>{label}</div>
      </div>
    </Link>
  );
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [vitals, setVitals] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [apptRes, prescRes, notifRes, vitalsRes] = await Promise.all([
          api.get("/api/appointments/patient"),
          api.get("/api/prescriptions"),
          api.get("/api/notifications"),
          api.get("/api/vitals"),
        ]);
        setAppointments(apptRes.data.data || []);
        setPrescriptions(prescRes.data.data || []);
        setNotifications(notifRes.data.data || []);
        const vList = vitalsRes.data.data || [];
        setVitals(vList[0] || null);
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const upcoming = appointments.filter(a => ["PENDING", "CONFIRMED"].includes(a.status));
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const statusColor = { PENDING: "#f59e0b", CONFIRMED: "#10b981", COMPLETED: "#6366f1", CANCELLED: "#ef4444", NO_SHOW: "#6b7280" };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", fontSize: "2rem", margin: 0 }}>
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p style={{ color: "#004f7a", fontFamily: "Poppins, sans-serif", marginTop: "6px" }}>
            Here's your health summary for today
          </p>
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorCard message={error} />}

        {!loading && !error && (
          <>
            {/* Summary Cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "40px" }}>
              <StatCard icon="📅" label="Upcoming Appointments" value={upcoming.length} color="#0a5cc2" link="/patient/appointments" />
              <StatCard icon="🔔" label="Unread Notifications" value={unreadCount} color="#f59e0b" link="/notifications" />
              <StatCard icon="💊" label="Total Prescriptions" value={prescriptions.length} color="#10b981" link="/patient/prescriptions" />
              <StatCard icon="❤️" label="Last Heart Rate" value={vitals?.heartRate ? `${vitals.heartRate} bpm` : "—"} color="#ef4444" link="/patient/vitals" />
            </div>

            {/* Upcoming Appointments */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
              <div style={{ background: "white", borderRadius: "15px", padding: "28px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
                <h3 style={{ fontFamily: "Poppins, sans-serif", color: primaryBlue, fontWeight: 700, marginBottom: "20px" }}>
                  📅 Upcoming Appointments
                </h3>
                {upcoming.slice(0, 3).length === 0 ? (
                  <p style={{ color: "#999", fontFamily: "Poppins, sans-serif" }}>No upcoming appointments.</p>
                ) : upcoming.slice(0, 3).map(a => (
                  <div key={a.id} style={{ padding: "14px", borderRadius: "10px", background: "#f0f8ff",
                    marginBottom: "12px", borderLeft: "4px solid #0a5cc2" }}>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600, color: "#333" }}>
                      Dr. {a.doctor?.name}
                    </div>
                    <div style={{ color: "#666", fontSize: "0.85rem", fontFamily: "Poppins, sans-serif" }}>
                      {a.slot?.slotDate} • {a.slot?.startTime} — {a.type}
                    </div>
                    <span style={{ display: "inline-block", marginTop: "6px", padding: "2px 10px",
                      borderRadius: "20px", background: statusColor[a.status] || "#999",
                      color: "white", fontSize: "0.75rem", fontFamily: "Poppins, sans-serif" }}>
                      {a.status}
                    </span>
                  </div>
                ))}
                <Link to="/patient/appointments" style={{ color: "#0077b6", fontFamily: "Poppins, sans-serif",
                  fontSize: "0.9rem", textDecoration: "none", fontWeight: 500 }}>
                  View all →
                </Link>
              </div>

              {/* Recent Prescriptions */}
              <div style={{ background: "white", borderRadius: "15px", padding: "28px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
                <h3 style={{ fontFamily: "Poppins, sans-serif", color: primaryBlue, fontWeight: 700, marginBottom: "20px" }}>
                  💊 Recent Prescriptions
                </h3>
                {prescriptions.slice(0, 2).length === 0 ? (
                  <p style={{ color: "#999", fontFamily: "Poppins, sans-serif" }}>No prescriptions yet.</p>
                ) : prescriptions.slice(0, 2).map(p => (
                  <div key={p.id} style={{ padding: "14px", borderRadius: "10px", background: "#f0fff4",
                    marginBottom: "12px", borderLeft: "4px solid #10b981" }}>
                    <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600, color: "#333" }}>
                      Dr. {p.doctor?.name}
                    </div>
                    <div style={{ color: "#666", fontSize: "0.85rem", fontFamily: "Poppins, sans-serif" }}>
                      {new Date(p.createdAt).toLocaleDateString()} • {p.medicineCount} medicine(s)
                    </div>
                  </div>
                ))}
                <Link to="/patient/prescriptions" style={{ color: "#0077b6", fontFamily: "Poppins, sans-serif",
                  fontSize: "0.9rem", textDecoration: "none", fontWeight: 500 }}>
                  View all →
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
      <Footer />
    </div>
  );
}
