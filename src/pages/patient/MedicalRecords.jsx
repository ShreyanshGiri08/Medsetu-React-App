import { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

export default function MedicalRecords() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ title: "", fileType: "OTHER", recordDate: "" });
  const [selectedFile, setSelectedFile] = useState(null);
  const fileRef = useRef();

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/records");
      setRecords(data.data || []);
    } catch { setError("Failed to load records."); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchRecords(); }, []);

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) setSelectedFile(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile || !form.title) { setError("Please select a file and enter a title."); return; }
    setUploading(true); setError("");
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("title", form.title);
      fd.append("fileType", form.fileType);
      if (form.recordDate) fd.append("recordDate", form.recordDate);
      await api.post("/api/records", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setForm({ title: "", fileType: "OTHER", recordDate: "" });
      setSelectedFile(null);
      fetchRecords();
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed.");
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this record?")) return;
    try {
      await api.delete(`/api/records/${id}`);
      fetchRecords();
    } catch { setError("Delete failed."); }
  };

  const fileTypeColors = { LAB_REPORT: "#6366f1", PRESCRIPTION: "#10b981", IMAGING: "#f59e0b", OTHER: "#6b7280" };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "40px 20px" }}>
        <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", marginBottom: "28px" }}>
          📁 Medical Records
        </h1>

        {error && <ErrorCard message={error} />}

        {/* Upload Zone */}
        <div style={{ background: "white", borderRadius: "15px", padding: "28px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "32px" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
            ⬆️ Upload New Record
          </h3>
          <form onSubmit={handleUpload}>
            {/* Drag and Drop Zone */}
            <div onClick={() => fileRef.current.click()}
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              style={{ border: `2px dashed ${dragging ? "#0a5cc2" : "#caf0f8"}`,
                borderRadius: "12px", padding: "40px", textAlign: "center", cursor: "pointer",
                background: dragging ? "#e8f4fd" : "#f8fbff",
                transition: "all 0.3s", marginBottom: "20px" }}>
              <div style={{ fontSize: "2.5rem" }}>📤</div>
              <p style={{ fontFamily: "Poppins, sans-serif", color: "#0077b6", fontWeight: 500, margin: "8px 0" }}>
                {selectedFile ? `✅ ${selectedFile.name}` : "Drag & drop a file, or click to browse"}
              </p>
              <p style={{ color: "#999", fontSize: "0.85rem", fontFamily: "Poppins, sans-serif" }}>
                PDF, PNG, JPG accepted
              </p>
              <input ref={fileRef} type="file" accept=".pdf,.png,.jpg,.jpeg"
                style={{ display: "none" }} onChange={e => setSelectedFile(e.target.files[0])} />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px", marginBottom: "20px" }}>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px" }}>Title *</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required
                  placeholder="e.g. Blood Report Jan 2025"
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px" }}>Type</label>
                <select value={form.fileType} onChange={e => setForm({ ...form, fileType: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }}>
                  {["LAB_REPORT", "PRESCRIPTION", "IMAGING", "OTHER"].map(t =>
                    <option key={t} value={t}>{t.replace("_", " ")}</option>
                  )}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px" }}>Record Date</label>
                <input type="date" value={form.recordDate} onChange={e => setForm({ ...form, recordDate: e.target.value })}
                  style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
            </div>

            <button type="submit" disabled={uploading}
              style={{ padding: "12px 32px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                color: "white", border: "none", borderRadius: "8px", fontFamily: "Poppins, sans-serif",
                fontWeight: 600, cursor: uploading ? "not-allowed" : "pointer" }}>
              {uploading ? "Uploading..." : "Upload Record"}
            </button>
          </form>
        </div>

        {/* Records List */}
        {loading ? <LoadingSpinner /> : records.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px", background: "white", borderRadius: "15px" }}>
            <div style={{ fontSize: "3rem" }}>📭</div>
            <p style={{ fontFamily: "Poppins, sans-serif", color: "#666" }}>No records uploaded yet.</p>
          </div>
        ) : records.map(r => (
          <div key={r.id} style={{ background: "white", borderRadius: "12px", padding: "20px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "12px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            borderLeft: `4px solid ${fileTypeColors[r.fileType] || "#6b7280"}` }}>
            <div>
              <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, color: "#333" }}>{r.title}</div>
              <div style={{ fontSize: "0.82rem", color: "#888", fontFamily: "Poppins, sans-serif", marginTop: "2px" }}>
                {r.recordDate} • Uploaded {new Date(r.uploadedAt).toLocaleDateString()}
              </div>
              <span style={{ display: "inline-block", marginTop: "6px", padding: "2px 10px", borderRadius: "20px",
                background: "#e8f4fd", color: fileTypeColors[r.fileType] || "#6b7280",
                fontSize: "0.75rem", fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                {r.fileType?.replace("_", " ")}
              </span>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <a href={`http://localhost:8080/api/records/${r.id}/download`}
                target="_blank" rel="noreferrer"
                style={{ padding: "8px 16px", background: "#e8f4fd", color: "#0a5cc2",
                  borderRadius: "8px", textDecoration: "none", fontFamily: "Poppins, sans-serif",
                  fontSize: "0.85rem", fontWeight: 600 }}>
                ⬇️ Download
              </a>
              <button onClick={() => handleDelete(r.id)}
                style={{ padding: "8px 16px", background: "#fee2e2", color: "#ef4444",
                  border: "none", borderRadius: "8px", cursor: "pointer",
                  fontFamily: "Poppins, sans-serif", fontSize: "0.85rem", fontWeight: 600 }}>
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      <Footer />
    </div>
  );
}
