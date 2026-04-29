import { useState, useEffect } from "react";
import api from "../../services/api";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorCard from "../../components/ErrorCard";

export default function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [expanded, setExpanded] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/api/prescriptions")
      .then(({ data }) => setPrescriptions(data.data || []))
      .catch(() => setError("Failed to load prescriptions."))
      .finally(() => setLoading(false));
  }, []);

  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const fetchDetail = async (p) => {
    if (p.medicines) return;
    try {
      const { data } = await api.get(`/api/prescriptions/${p.id}`);
      setPrescriptions(prev => prev.map(x => x.id === p.id ? { ...x, ...data.data } : x));
    } catch {}
  };

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "40px 20px" }}>
        <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f", marginBottom: "28px" }}>
          💊 My Prescriptions
        </h1>

        {loading && <LoadingSpinner />}
        {error && <ErrorCard message={error} />}

        {!loading && prescriptions.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px", background: "white", borderRadius: "15px" }}>
            <div style={{ fontSize: "3rem" }}>📭</div>
            <p style={{ fontFamily: "Poppins, sans-serif", color: "#666" }}>No prescriptions yet.</p>
          </div>
        )}

        {prescriptions.map(p => (
          <div key={p.id} style={{ background: "white", borderRadius: "15px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)", marginBottom: "16px", overflow: "hidden" }}>
            {/* Header */}
            <div style={{ padding: "20px 24px", display: "flex", justifyContent: "space-between",
              alignItems: "center", cursor: "pointer", borderBottom: expanded[p.id] ? "1px solid #e8f4fd" : "none" }}
              onClick={() => { toggleExpand(p.id); fetchDetail(p); }}>
              <div>
                <div style={{ fontFamily: "Poppins, sans-serif", fontWeight: 700, color: "#0a5cc2", fontSize: "1.05rem" }}>
                  Dr. {p.doctor?.name}
                </div>
                <div style={{ color: "#888", fontSize: "0.85rem", fontFamily: "Poppins, sans-serif", marginTop: "2px" }}>
                  {new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                  {" "}• {p.medicineCount} medicine(s)
                </div>
              </div>
              <span style={{ fontSize: "1.2rem", transition: "transform 0.3s",
                transform: expanded[p.id] ? "rotate(180deg)" : "rotate(0deg)" }}>
                ▼
              </span>
            </div>

            {/* Expanded medicines */}
            {expanded[p.id] && (
              <div style={{ padding: "20px 24px" }}>
                {p.notes && (
                  <div style={{ background: "#f0f8ff", borderRadius: "8px", padding: "12px",
                    marginBottom: "16px", color: "#0077b6", fontFamily: "Poppins, sans-serif",
                    fontSize: "0.9rem", borderLeft: "4px solid #0a5cc2" }}>
                    📝 {p.notes}
                  </div>
                )}
                {p.medicines ? (
                  <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Poppins, sans-serif" }}>
                    <thead>
                      <tr style={{ background: "#0a5cc2", color: "white" }}>
                        {["Medicine", "Dosage", "Frequency", "Duration"].map(h => (
                          <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: "0.85rem" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {p.medicines.map((m, i) => (
                        <tr key={m.id} style={{ background: i % 2 === 0 ? "#f8fbff" : "white" }}>
                          <td style={{ padding: "10px 12px", fontWeight: 600, color: "#333" }}>{m.medicineName}</td>
                          <td style={{ padding: "10px 12px", color: "#555" }}>{m.dosage || "—"}</td>
                          <td style={{ padding: "10px 12px", color: "#555" }}>{m.frequency || "—"}</td>
                          <td style={{ padding: "10px 12px", color: "#555" }}>{m.duration || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <LoadingSpinner message="Loading medicines..." />}
              </div>
            )}
          </div>
        ))}
      </div>
      <Footer />
    </div>
  );
}
