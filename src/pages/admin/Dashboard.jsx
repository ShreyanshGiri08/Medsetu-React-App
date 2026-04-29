import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, chatsRes] = await Promise.all([
          api.get("/api/admin/stats"),
          api.get("/api/admin/chats/escalated"),
        ]);
        setStats(statsRes.data.data);
        setChats(chatsRes.data.data || []);
      } catch {
        setError("Failed to load admin data.");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const statCards = stats ? [
    { icon: "👥", label: "Total Users", value: stats.totalUsers, color: "#0a5cc2" },
    { icon: "🩺", label: "Total Doctors", value: stats.totalDoctors, color: "#0077b6" },
    { icon: "📅", label: "Appointments Today", value: stats.appointmentsToday, color: "#10b981" },
    { icon: "💰", label: "Total Revenue", value: `₹${Number(stats.totalRevenue || 0).toLocaleString("en-IN")}`, color: "#6366f1" },
    { icon: "🚨", label: "Escalated Chats", value: stats.escalatedChats, color: "#ef4444" },
  ] : [];

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ marginBottom: "32px" }}>
          <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", fontSize: "2rem", margin: 0 }}>
            Admin Dashboard 🛡️
          </h1>
          <p style={{ color: "#004f7a", fontFamily: "Poppins, sans-serif", marginTop: "6px" }}>
            Platform overview & management
          </p>
        </div>

        {loading && <LoadingSpinner />}
        {error && <ErrorCard message={error} />}

        {!loading && !error && (
          <>
            {/* Stats Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "20px", marginBottom: "40px" }}>
              {statCards.map((s, i) => (
                <div key={i} style={{ background: "white", borderRadius: "15px", padding: "24px",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.1)", textAlign: "center",
                  transition: "transform 0.3s", cursor: "default" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "translateY(-8px)"}
                  onMouseLeave={e => e.currentTarget.style.transform = ""}>
                  <div style={{ fontSize: "2rem" }}>{s.icon}</div>
                  <div style={{ fontSize: "1.8rem", fontWeight: 700, color: s.color, fontFamily: "Poppins, sans-serif" }}>{s.value}</div>
                  <div style={{ color: "#666", fontFamily: "Poppins, sans-serif", fontSize: "0.85rem" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Quick Links */}
            <div style={{ display: "flex", gap: "16px", marginBottom: "32px", flexWrap: "wrap" }}>
              <Link to="/api/admin/doctors" style={{ textDecoration: "none" }}>
                <button style={{ padding: "12px 24px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                  color: "white", border: "none", borderRadius: "8px", fontFamily: "Poppins, sans-serif",
                  fontWeight: 600, cursor: "pointer", transition: "transform 0.3s" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                  onMouseLeave={e => e.currentTarget.style.transform = ""}>
                  ✅ Approve Doctors
                </button>
              </Link>
              <Link to="/api/admin/users" style={{ textDecoration: "none" }}>
                <button style={{ padding: "12px 24px", background: "linear-gradient(90deg, #00b4d8, #0077b6)",
                  color: "white", border: "none", borderRadius: "8px", fontFamily: "Poppins, sans-serif",
                  fontWeight: 600, cursor: "pointer", transition: "transform 0.3s" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                  onMouseLeave={e => e.currentTarget.style.transform = ""}>
                  👥 Manage Users
                </button>
              </Link>
            </div>

            {/* Escalated Chats Table */}
            <div style={{ background: "white", borderRadius: "15px", padding: "28px", boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
              <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
                🚨 Escalated AI Chat Sessions
              </h3>
              {chats.length === 0 ? (
                <p style={{ color: "#999", fontFamily: "Poppins, sans-serif" }}>No escalated sessions.</p>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Poppins, sans-serif" }}>
                    <thead>
                      <tr style={{ background: "#0a5cc2", color: "white" }}>
                        {["Patient", "Last Message", "Status", "Updated", "Action"].map(h => (
                          <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, fontSize: "0.9rem" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {chats.map((c, i) => (
                        <tr key={c.sessionId} style={{ background: i % 2 === 0 ? "#f8fbff" : "white",
                          transition: "background 0.3s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#e8f4fd"}
                          onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "#f8fbff" : "white"}>
                          <td style={{ padding: "12px 16px", fontWeight: 600, color: "#333" }}>{c.patientName}</td>
                          <td style={{ padding: "12px 16px", color: "#666", fontSize: "0.85rem", maxWidth: "300px" }}>
                            {c.lastMessage || "—"}
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ padding: "3px 12px", borderRadius: "20px",
                              background: "#fef3c7", color: "#d97706", fontSize: "0.8rem", fontWeight: 600 }}>
                              {c.status}
                            </span>
                          </td>
                          <td style={{ padding: "12px 16px", color: "#666", fontSize: "0.85rem" }}>
                            {c.updatedAt ? new Date(c.updatedAt).toLocaleString() : "—"}
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            <button style={{ padding: "6px 16px", background: "#0a5cc2", color: "white",
                              border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "0.85rem",
                              fontFamily: "Poppins, sans-serif", transition: "transform 0.3s" }}
                              onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                              onMouseLeave={e => e.currentTarget.style.transform = ""}>
                              Respond
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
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
