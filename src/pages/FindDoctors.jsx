import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function FindDoctors() {
  const [doctors, setDoctors]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [search, setSearch]         = useState("");
  const [filterSpec, setFilterSpec] = useState("");
  const [page, setPage]             = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [specs, setSpecs]           = useState([]);

  const fetchDoctors = async () => {
    setLoading(true); setError("");
    try {
      const params = new URLSearchParams({ page, size: 12 });
      if (filterSpec) params.set("specialization", filterSpec);
      const { data } = await api.get(`/api/doctors?${params}`);
      const list = data.data?.content || [];
      setDoctors(list);
      setTotalPages(data.data?.totalPages || 1);
      if (page === 0 && list.length > 0) {
        setSpecs([...new Set(list.map(d => d.specialization).filter(Boolean))]);
      }
    } catch {
      setError("Could not connect to the server. Make sure the backend is running.");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchDoctors(); }, [page, filterSpec]);

  const filtered = search.trim()
    ? doctors.filter(d =>
        [d.name, d.specialization, d.hospitalName].some(f =>
          f?.toLowerCase().includes(search.toLowerCase())))
    : doctors;

  return (
    <>
      <Navbar />

      {/* Page Header */}
      <div className="medsetu-header" style={{ padding: "30px 20px" }}>
        <div className="header-content">
          <h2 className="brand-title" style={{ fontSize: "2rem" }}>Find Your Doctor</h2>
          <p className="tagline">Connect with top specialists across all medical fields</p>
        </div>
      </div>

      <div className="container py-4" style={{ minHeight: "60vh" }}>

        {/* Search + Filter Row */}
        <div className="row mb-4 g-3 align-items-center">
          <div className="col-md-6">
            <input
              className="form-control form-control-lg shadow-sm"
              placeholder="🔍 Search by name, specialization or hospital..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <div className="d-flex flex-wrap gap-2">
              <button
                onClick={() => { setFilterSpec(""); setPage(0); }}
                className={`btn btn-sm ${!filterSpec ? "btn-primary" : "btn-outline-primary"}`}>
                All
              </button>
              {specs.map(s => (
                <button key={s}
                  onClick={() => { setFilterSpec(s); setPage(0); }}
                  className={`btn btn-sm ${filterSpec === s ? "btn-primary" : "btn-outline-primary"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* States */}
        {loading && (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
            <p className="mt-3 text-muted">Loading doctors...</p>
          </div>
        )}

        {!loading && error && (
          <div className="alert alert-danger text-center">
            <strong>⚠️ {error}</strong>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-5">
            <div style={{ fontSize: "3rem" }}>🔍</div>
            <h5 className="mt-3" style={{ color: "#0a5cc2" }}>No doctors found</h5>
            {doctors.length === 0
              ? <p className="text-muted">No approved doctors are listed yet. Please check back later.</p>
              : <p className="text-muted">Try a different search or specialization.</p>
            }
          </div>
        )}

        {/* Doctor Cards */}
        {!loading && filtered.length > 0 && (
          <div className="row g-4">
            {filtered.map(doc => (
              <div key={doc.id} className="col-sm-6 col-lg-4 col-xl-3">
                <div className="card doctor-card h-100">
                  {/* Avatar */}
                  <div style={{ height: "160px", overflow: "hidden",
                    background: "linear-gradient(135deg, #caf0f8, #90e0ef)",
                    display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {doc.profilePicUrl
                      ? <img src={doc.profilePicUrl} alt={doc.name}
                          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 15%" }} />
                      : <svg width="72" height="72" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="8" r="4" fill="#0077b6" opacity="0.7"/>
                          <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="#0077b6" strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/>
                        </svg>
                    }
                  </div>

                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title mb-1">Dr. {doc.name}</h5>
                    <p className="text-muted small mb-1">
                      <strong>{doc.specialization || "General"}</strong>
                    </p>
                    <p className="text-muted small mb-1">🏥 {doc.hospitalName || "—"}</p>
                    <p className="text-muted small mb-2">
                      🎓 {doc.qualification || "MBBS"} &nbsp;·&nbsp; {doc.experienceYears || 0} yrs exp
                    </p>

                    {/* Rating */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span style={{ color: "#f59e0b", fontSize: "0.9rem", letterSpacing: "2px" }}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <span key={i} style={{ color: i < Math.round(doc.avgRating || 0) ? "#f59e0b" : "#ddd" }}>★</span>
                        ))}
                        <span className="text-muted ms-1" style={{ fontSize: "0.8rem" }}>
                          ({Number(doc.avgRating || 0).toFixed(1)})
                        </span>
                      </span>
                      <span className="fw-bold" style={{ color: "#198754" }}>
                        ₹{doc.consultationFees}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="d-flex gap-2 mt-auto">
                      <Link to={`/doctors/${doc.id}`} className="btn btn-outline-primary btn-sm flex-fill">
                        Profile
                      </Link>
                      <Link to={`/book-appointment?doctorId=${doc.id}`} className="btn btn-primary btn-sm flex-fill">
                        Book
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && !loading && (
          <div className="d-flex justify-content-center gap-2 mt-4">
            <button className="btn btn-outline-primary" disabled={page === 0}
              onClick={() => setPage(p => p - 1)}>← Previous</button>
            <span className="btn disabled">Page {page + 1} / {totalPages}</span>
            <button className="btn btn-outline-primary" disabled={page >= totalPages - 1}
              onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
