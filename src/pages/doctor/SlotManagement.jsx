import { useState, useEffect } from "react";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

export default function SlotManagement() {
  const [slots, setSlots]       = useState([]);
  const [date, setDate]         = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [form, setForm]         = useState({ slotDate: "", startTime: "", endTime: "" });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess]   = useState("");
  const [picFile, setPicFile]   = useState(null);
  const [picUploading, setPicUploading] = useState(false);
  const [picUrl, setPicUrl]     = useState("");

  const fetchSlots = async () => {
    setLoading(true); setError("");
    try {
      const { data } = await api.get(`/api/slots?date=${date}`);
      setSlots(data.data || []);
    } catch { setError("Failed to fetch slots."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchSlots(); }, [date]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError(""); setSuccess("");
    try {
      await api.post("/api/slots", form);
      setSuccess("Slot created successfully!");
      setForm({ slotDate: "", startTime: "", endTime: "" });
      // If the new slot is on the currently viewed date, refresh immediately
      if (form.slotDate === date) fetchSlots();
      else setDate(form.slotDate); // switch view to the new slot's date
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create slot.");
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this slot?")) return;
    try {
      await api.delete(`/api/slots/${id}`);
      fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || "Cannot delete booked slot.");
    }
  };

  const handlePicUpload = async (e) => {
    e.preventDefault();
    if (!picFile) return;
    const fd = new FormData();
    fd.append("file", picFile);
    setPicUploading(true);
    try {
      const { data } = await api.post("/api/doctors/me/profile-picture", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setPicUrl(data.data.profilePicUrl || "");
      setSuccess("Profile picture updated! It will appear on Find Doctors.");
      setPicFile(null);
    } catch {
      setError("Failed to upload picture.");
    } finally { setPicUploading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "820px", margin: "0 auto", padding: "40px 20px" }}>
        <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", marginBottom: "28px" }}>
          Slot Management
        </h1>

        {error && <ErrorCard message={error} />}
        {success && (
          <div className="alert alert-success py-2 small mb-3">{success}</div>
        )}

        {/* Profile Picture Upload */}
        <div style={{ background: "white", borderRadius: "15px", padding: "24px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "28px" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "16px" }}>
            Profile Picture
          </h3>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
            {picUrl && (
              <img src={picUrl} alt="Profile"
                style={{ width: "80px", height: "80px", borderRadius: "50%", objectFit: "cover",
                  border: "3px solid #caf0f8" }} />
            )}
            <form onSubmit={handlePicUpload} style={{ display: "flex", gap: "12px", alignItems: "center", flex: 1 }}>
              <input type="file" accept="image/*"
                onChange={e => setPicFile(e.target.files[0])}
                className="form-control form-control-sm" style={{ maxWidth: "280px" }} />
              <button type="submit" disabled={!picFile || picUploading}
                className="btn btn-primary btn-sm">
                {picUploading ? "Uploading..." : "Upload"}
              </button>
            </form>
          </div>
          <p className="text-muted small mt-2 mb-0">This photo appears on the Find Doctors page for patients.</p>
        </div>

        {/* Create Slot Form */}
        <div style={{ background: "white", borderRadius: "15px", padding: "28px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "28px" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
            Create New Slot
          </h3>
          <form onSubmit={handleCreate}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "20px" }}>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                  marginBottom: "6px", fontSize: "0.9rem" }}>Date *</label>
                <input type="date" value={form.slotDate} min={new Date().toISOString().split("T")[0]}
                  onChange={e => setForm(f => ({ ...f, slotDate: e.target.value }))} required
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                  marginBottom: "6px", fontSize: "0.9rem" }}>Start Time *</label>
                <input type="time" value={form.startTime}
                  onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                  marginBottom: "6px", fontSize: "0.9rem" }}>End Time *</label>
                <input type="time" value={form.endTime}
                  onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
            </div>
            <button type="submit" disabled={submitting}
              style={{ padding: "12px 28px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                color: "white", border: "none", borderRadius: "8px",
                fontFamily: "Poppins, sans-serif", fontWeight: 600, cursor: submitting ? "not-allowed" : "pointer" }}>
              {submitting ? "Creating..." : "Create Slot"}
            </button>
          </form>
        </div>

        {/* Slot List for selected date */}
        <div style={{ background: "white", borderRadius: "15px", padding: "28px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, margin: 0 }}>
              Slots for Date
            </h3>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              style={{ padding: "8px 14px", borderRadius: "8px", border: "1px solid #dee2e6",
                fontFamily: "Poppins, sans-serif" }} />
          </div>

          {loading ? <LoadingSpinner /> : slots.length === 0 ? (
            <p style={{ color: "#999", fontFamily: "Poppins, sans-serif", textAlign: "center", padding: "30px" }}>
              No slots for this date.
            </p>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "14px" }}>
              {slots.map(slot => (
                <div key={slot.id} style={{
                  borderRadius: "12px", padding: "16px",
                  background: slot.isBooked ? "#f0fff4" : "#f0f8ff",
                  border: `2px solid ${slot.isBooked ? "#10b981" : "#caf0f8"}`,
                  position: "relative"
                }}>
                  <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, color: "#333", fontSize: "1rem" }}>
                    {slot.startTime} – {slot.endTime}
                  </div>
                  <div style={{ marginTop: "6px" }}>
                    <span style={{ padding: "2px 10px", borderRadius: "20px", fontSize: "0.75rem",
                      fontFamily: "Poppins, sans-serif", fontWeight: 600,
                      background: slot.isBooked ? "#d1fae5" : "#e8f4fd",
                      color: slot.isBooked ? "#065f46" : "#0077b6" }}>
                      {slot.isBooked ? "✅ Booked" : "🔵 Available"}
                    </span>
                  </div>
                  {!slot.isBooked && (
                    <button onClick={() => handleDelete(slot.id)}
                      style={{ position: "absolute", top: "10px", right: "10px",
                        background: "#fee2e2", color: "#ef4444", border: "none",
                        borderRadius: "6px", padding: "4px 10px", cursor: "pointer",
                        fontSize: "0.78rem", fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
