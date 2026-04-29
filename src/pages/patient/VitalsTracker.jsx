import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from "recharts";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

const METRICS = [
  { key: "bpSystolic",  label: "BP Systolic",  color: "#0a5cc2", unit: "mmHg" },
  { key: "bpDiastolic", label: "BP Diastolic", color: "#00b4d8", unit: "mmHg" },
  { key: "bloodSugar",  label: "Blood Sugar",  color: "#f59e0b", unit: "mg/dL" },
  { key: "weight",      label: "Weight",       color: "#10b981", unit: "kg"    },
  { key: "heartRate",   label: "Heart Rate",   color: "#ef4444", unit: "bpm"  },
  { key: "temperature", label: "Temperature",  color: "#6366f1", unit: "°C"   },
];

export default function VitalsTracker() {
  const [trend, setTrend]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [form, setForm]         = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const fetchTrend = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/vitals/trend");
      const mapped = (data.data || []).map(v => ({
        ...v,
        date: v.recordedAt ? new Date(v.recordedAt).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "",
      }));
      setTrend(mapped);
    } catch { setError("Failed to load vitals."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTrend(); }, []);

  const handleLog = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccessMsg("");
    try {
      await api.post("/api/vitals", form);
      setForm({});
      setSuccessMsg("✅ Vitals logged successfully!");
      fetchTrend();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log vitals.");
    } finally { setSubmitting(false); }
  };

  const inputStyle = {
    width: "100%", padding: "10px 14px", borderRadius: "8px",
    border: "1px solid #dee2e6", fontFamily: "Poppins, sans-serif",
    fontSize: "0.9rem", boxSizing: "border-box",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "40px 20px" }}>
        <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", marginBottom: "8px" }}>
          ❤️ Vitals Tracker
        </h1>
        <p style={{ color: "#004f7a", fontFamily: "Poppins, sans-serif", marginBottom: "32px" }}>
          Log and track your health metrics over time
        </p>

        {error && <ErrorCard message={error} />}
        {successMsg && (
          <div style={{ background: "#d1fae5", border: "1px solid #6ee7b7", borderRadius: "10px",
            padding: "14px", marginBottom: "20px", color: "#065f46", fontFamily: "Poppins, sans-serif",
            fontWeight: 600 }}>
            {successMsg}
          </div>
        )}

        {/* Log Form */}
        <div style={{ background: "white", borderRadius: "15px", padding: "28px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "32px" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
            📊 Log New Vitals
          </h3>
          <form onSubmit={handleLog}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "20px" }}>
              {METRICS.map(m => (
                <div key={m.key}>
                  <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                    color: "#333", marginBottom: "6px", fontSize: "0.85rem" }}>
                    <span style={{ color: m.color, marginRight: "4px" }}>●</span>{m.label} ({m.unit})
                  </label>
                  <input
                    type="number" step="0.1" placeholder={`e.g. ${m.key === "bpSystolic" ? 120 : m.key === "heartRate" ? 72 : m.key === "weight" ? 65 : m.key === "temperature" ? 37 : m.key === "bloodSugar" ? 95 : 80}`}
                    value={form[m.key] || ""}
                    onChange={e => setForm(f => ({ ...f, [m.key]: e.target.value }))}
                    style={inputStyle}
                  />
                </div>
              ))}
            </div>
            <button type="submit" disabled={submitting}
              style={{ padding: "12px 32px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                color: "white", border: "none", borderRadius: "8px",
                fontFamily: "Poppins, sans-serif", fontWeight: 600, cursor: submitting ? "not-allowed" : "pointer" }}>
              {submitting ? "Logging..." : "Log Vitals"}
            </button>
          </form>
        </div>

        {/* Trend Chart */}
        <div style={{ background: "white", borderRadius: "15px", padding: "28px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "24px" }}>
            📈 30-Day Trends
          </h3>
          {loading ? <LoadingSpinner /> : trend.length === 0 ? (
            <p style={{ color: "#999", fontFamily: "Poppins, sans-serif", textAlign: "center", padding: "40px" }}>
              No vitals data yet. Log your first entry above.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={360}>
              <LineChart data={trend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f4fd" />
                <XAxis dataKey="date" tick={{ fontFamily: "Poppins, sans-serif", fontSize: 11 }} />
                <YAxis tick={{ fontFamily: "Poppins, sans-serif", fontSize: 11 }} />
                <Tooltip contentStyle={{ fontFamily: "Poppins, sans-serif", borderRadius: "8px", border: "1px solid #caf0f8" }} />
                <Legend wrapperStyle={{ fontFamily: "Poppins, sans-serif", fontSize: "0.85rem" }} />
                {METRICS.map(m => (
                  <Line key={m.key} type="monotone" dataKey={m.key} name={m.label}
                    stroke={m.color} strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} connectNulls />
                ))}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
