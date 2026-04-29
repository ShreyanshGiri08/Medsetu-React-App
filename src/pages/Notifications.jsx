import { useState, useEffect } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorCard from "../components/ErrorCard";

const typeColor = {
  APPOINTMENT: { bg: "#dbeafe", color: "#1d4ed8", icon: "📅" },
  PRESCRIPTION: { bg: "#dcfce7", color: "#15803d", icon: "💊" },
  REMINDER:     { bg: "#fef3c7", color: "#b45309", icon: "⏰" },
  SYSTEM:       { bg: "#f3f4f6", color: "#374151", icon: "🔔" },
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState("");

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/notifications");
      setNotifications(data.data || []);
    } catch { setError("Failed to load notifications."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNotifications(); }, []);

  const markRead = async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.patch("/api/notifications/read-all");
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch { setError("Failed to mark all as read."); }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "740px", margin: "0 auto", padding: "40px 20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <div>
            <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", margin: 0 }}>
              🔔 Notifications
            </h1>
            {unreadCount > 0 && (
              <span style={{ fontFamily: "Poppins, sans-serif", color: "#0077b6", fontSize: "0.9rem" }}>
                {unreadCount} unread
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button onClick={markAllRead}
              style={{ padding: "10px 20px", background: "white", color: "#0a5cc2",
                border: "2px solid #0a5cc2", borderRadius: "8px", cursor: "pointer",
                fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: "0.88rem",
                transition: "all 0.3s" }}
              onMouseEnter={e => { e.currentTarget.style.background = "#0a5cc2"; e.currentTarget.style.color = "white"; }}
              onMouseLeave={e => { e.currentTarget.style.background = "white"; e.currentTarget.style.color = "#0a5cc2"; }}>
              ✓ Mark all as read
            </button>
          )}
        </div>

        {error && <ErrorCard message={error} />}
        {loading && <LoadingSpinner />}

        {!loading && notifications.length === 0 && (
          <div style={{ textAlign: "center", padding: "80px 20px", background: "white", borderRadius: "15px" }}>
            <div style={{ fontSize: "3.5rem", marginBottom: "12px" }}>🎉</div>
            <p style={{ fontFamily: "Poppins, sans-serif", color: "#666", fontSize: "1rem" }}>
              You're all caught up! No notifications.
            </p>
          </div>
        )}

        {!loading && notifications.map(n => {
          const style = typeColor[n.type] || typeColor.SYSTEM;
          return (
            <div key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              style={{
                background: n.isRead ? "white" : "#f0f8ff",
                borderRadius: "14px", padding: "18px 22px",
                boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                marginBottom: "12px",
                borderLeft: `5px solid ${n.isRead ? "#dee2e6" : "#0a5cc2"}`,
                cursor: n.isRead ? "default" : "pointer",
                display: "flex", gap: "16px", alignItems: "flex-start",
                transition: "transform 0.3s, box-shadow 0.3s",
                opacity: n.isRead ? 0.75 : 1,
              }}
              onMouseEnter={e => { if (!n.isRead) { e.currentTarget.style.transform = "translateX(4px)"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.12)"; }}}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = "0 2px 10px rgba(0,0,0,0.08)"; }}>
              <div style={{ width: "40px", height: "40px", borderRadius: "10px",
                background: style.bg, display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: "1.3rem", flexShrink: 0 }}>
                {style.icon}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontFamily: "Poppins, sans-serif", color: "#333",
                  fontSize: "0.92rem", lineHeight: 1.5 }}>
                  {n.message}
                </p>
                <div style={{ marginTop: "6px", display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ background: style.bg, color: style.color,
                    padding: "2px 10px", borderRadius: "20px",
                    fontSize: "0.72rem", fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                    {n.type}
                  </span>
                  <span style={{ color: "#aaa", fontSize: "0.78rem", fontFamily: "Poppins, sans-serif" }}>
                    {n.createdAt ? new Date(n.createdAt).toLocaleString("en-IN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : ""}
                  </span>
                  {!n.isRead && (
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%",
                      background: "#0a5cc2", display: "inline-block" }} />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <Footer />
    </div>
  );
}
