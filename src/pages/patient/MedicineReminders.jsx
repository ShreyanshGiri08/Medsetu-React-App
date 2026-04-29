import { useState, useEffect } from "react";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export default function MedicineReminders() {
  const [reminders, setReminders]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [form, setForm]             = useState({ medicineName: "", dosage: "", timeOfDay: "", repeatDays: [] });
  const [submitting, setSubmitting] = useState(false);

  const fetchReminders = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/reminders");
      setReminders(data.data || []);
    } catch { setError("Failed to load reminders."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchReminders(); }, []);

  const toggleDay = (day) => {
    setForm(f => ({
      ...f,
      repeatDays: f.repeatDays.includes(day)
        ? f.repeatDays.filter(d => d !== day)
        : [...f.repeatDays, day],
    }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.medicineName || !form.timeOfDay) { setError("Medicine name and time are required."); return; }
    setSubmitting(true); setError("");
    try {
      await api.post("/api/reminders", {
        medicineName: form.medicineName,
        dosage: form.dosage,
        timeOfDay: form.timeOfDay,
        repeatDays: form.repeatDays.join(","),
      });
      setForm({ medicineName: "", dosage: "", timeOfDay: "", repeatDays: [] });
      fetchReminders();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create reminder.");
    } finally { setSubmitting(false); }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/api/reminders/${id}/toggle`);
      fetchReminders();
    } catch { setError("Toggle failed."); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this reminder?")) return;
    try {
      await api.delete(`/api/reminders/${id}`);
      fetchReminders();
    } catch { setError("Delete failed."); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "820px", margin: "0 auto", padding: "40px 20px" }}>
        <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", marginBottom: "28px" }}>
          ⏰ Medicine Reminders
        </h1>

        {error && <ErrorCard message={error} />}

        {/* Create Form */}
        <div style={{ background: "white", borderRadius: "15px", padding: "28px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "32px" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
            ➕ New Reminder
          </h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "20px" }}>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px", fontSize: "0.9rem" }}>
                  Medicine Name *
                </label>
                <input value={form.medicineName} onChange={e => setForm(f => ({ ...f, medicineName: e.target.value }))}
                  placeholder="e.g. Metformin" required
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px", fontSize: "0.9rem" }}>
                  Dosage
                </label>
                <input value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))}
                  placeholder="e.g. 500mg"
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px", fontSize: "0.9rem" }}>
                  Time of Day *
                </label>
                <input type="time" value={form.timeOfDay} onChange={e => setForm(f => ({ ...f, timeOfDay: e.target.value }))} required
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
            </div>

            {/* Day Checkboxes */}
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                marginBottom: "10px", color: "#333", fontSize: "0.9rem" }}>
                Repeat on Days
              </label>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {DAYS.map(day => (
                  <button type="button" key={day} onClick={() => toggleDay(day)}
                    style={{ padding: "8px 16px", borderRadius: "20px", cursor: "pointer",
                      fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: "0.85rem",
                      transition: "all 0.2s",
                      background: form.repeatDays.includes(day) ? "#0a5cc2" : "#e8f4fd",
                      color: form.repeatDays.includes(day) ? "white" : "#0a5cc2",
                      border: `2px solid ${form.repeatDays.includes(day) ? "#0a5cc2" : "#caf0f8"}` }}>
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={submitting}
              style={{ padding: "12px 28px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                color: "white", border: "none", borderRadius: "8px",
                fontFamily: "Poppins, sans-serif", fontWeight: 600, cursor: submitting ? "not-allowed" : "pointer" }}>
              {submitting ? "Creating..." : "Create Reminder"}
            </button>
          </form>
        </div>

        {/* Reminders List */}
        {loading ? <LoadingSpinner /> : reminders.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", background: "white", borderRadius: "15px" }}>
            <div style={{ fontSize: "3rem" }}>⏰</div>
            <p style={{ fontFamily: "Poppins, sans-serif", color: "#666" }}>No reminders set yet.</p>
          </div>
        ) : (
          <div>
            <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#001f3f", fontWeight: 700, marginBottom: "16px" }}>
              Your Reminders
            </h3>
            {reminders.map(r => (
              <div key={r.id} style={{ background: "white", borderRadius: "12px", padding: "20px",
                boxShadow: "0 2px 10px rgba(0,0,0,0.08)", marginBottom: "12px",
                display: "flex", justifyContent: "space-between", alignItems: "center",
                opacity: r.isActive ? 1 : 0.6,
                borderLeft: `4px solid ${r.isActive ? "#10b981" : "#6b7280"}` }}>
                <div>
                  <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, color: "#333", fontSize: "1rem" }}>
                    💊 {r.medicineName}
                    {r.dosage && <span style={{ color: "#666", fontWeight: 400, marginLeft: "8px", fontSize: "0.9rem" }}>
                      — {r.dosage}
                    </span>}
                  </div>
                  <div style={{ color: "#0077b6", fontSize: "0.88rem", fontFamily: "Poppins, sans-serif", marginTop: "4px" }}>
                    🕐 {r.timeOfDay}
                    {r.repeatDays && <span style={{ marginLeft: "8px", color: "#888" }}>
                      📅 {r.repeatDays}
                    </span>}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  {/* Toggle switch */}
                  <div onClick={() => handleToggle(r.id)}
                    style={{ width: "44px", height: "24px", borderRadius: "12px", cursor: "pointer",
                      background: r.isActive ? "#10b981" : "#d1d5db", position: "relative", transition: "background 0.3s" }}>
                    <div style={{ position: "absolute", top: "3px",
                      left: r.isActive ? "22px" : "3px", width: "18px", height: "18px",
                      background: "white", borderRadius: "50%", transition: "left 0.3s",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
                  </div>
                  <span style={{ fontFamily: "Poppins, sans-serif", fontSize: "0.8rem",
                    color: r.isActive ? "#10b981" : "#6b7280", fontWeight: 600 }}>
                    {r.isActive ? "ON" : "OFF"}
                  </span>
                  <button onClick={() => handleDelete(r.id)}
                    style={{ padding: "6px 14px", background: "#fee2e2", color: "#ef4444",
                      border: "none", borderRadius: "8px", cursor: "pointer",
                      fontFamily: "Poppins, sans-serif", fontSize: "0.82rem", fontWeight: 600 }}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
