import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorCard from "../components/ErrorCard";

export default function DoctorProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor]     = useState(null);
  const [reviews, setReviews]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState("");
  const [review, setReview]     = useState({ rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState("");

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [docRes, revRes] = await Promise.all([
          api.get(`/api/doctors/${id}`),
          api.get(`/api/reviews/doctor/${id}`),
        ]);
        setDoctor(docRes.data.data);
        setReviews(revRes.data.data || []);
      } catch { setError("Failed to load doctor profile."); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [id]);

  const handleReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true); setReviewMsg("");
    try {
      await api.post("/api/reviews", { doctorId: id, rating: review.rating, comment: review.comment });
      setReviewMsg("✅ Review submitted!");
      setReview({ rating: 5, comment: "" });
      const { data } = await api.get(`/api/reviews/doctor/${id}`);
      setReviews(data.data || []);
    } catch (err) {
      setReviewMsg(err.response?.data?.message || "Failed to submit review.");
    } finally { setSubmittingReview(false); }
  };

  if (loading) return <div style={{ minHeight: "100vh", background: "#92bef4" }}><Navbar /><LoadingSpinner /></div>;
  if (error)   return <div style={{ minHeight: "100vh", background: "#92bef4" }}><Navbar /><ErrorCard message={error} /></div>;

  return (
    <div style={{ minHeight: "100vh", background: "#92bef4" }}>
      <Navbar />
      <div style={{ maxWidth: "960px", margin: "0 auto", padding: "40px 20px" }}>

        {/* Doctor Info Card */}
        <div style={{ background: "white", borderRadius: "20px", padding: "36px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.12)", marginBottom: "28px",
          display: "flex", gap: "28px", flexWrap: "wrap" }}>
          <div style={{ width: "100px", height: "100px", borderRadius: "50%",
            background: "linear-gradient(135deg, #0a5cc2, #00b4d8)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "2.8rem", flexShrink: 0 }}>
            👨‍⚕️
          </div>
          <div style={{ flex: 1, minWidth: "200px" }}>
            <h1 style={{ fontFamily: "Montserrat, sans-serif", fontWeight: 700, color: "#001f3f",
              fontSize: "1.8rem", margin: "0 0 4px" }}>
              Dr. {doctor.name}
            </h1>
            <div style={{ color: "#0077b6", fontFamily: "Poppins, sans-serif", fontWeight: 600, fontSize: "1.05rem" }}>
              {doctor.specialization}
            </div>
            <div style={{ color: "#555", fontFamily: "Poppins, sans-serif", fontSize: "0.9rem", marginTop: "6px" }}>
              🏥 {doctor.hospitalName || "—"} &nbsp;•&nbsp; 🎓 {doctor.qualification || "—"} &nbsp;•&nbsp; {doctor.experienceYears} yrs experience
            </div>
            <div style={{ display: "flex", gap: "24px", marginTop: "16px", flexWrap: "wrap" }}>
              <div style={{ background: "#f0f8ff", borderRadius: "10px", padding: "12px 20px", textAlign: "center" }}>
                <div style={{ color: "#f59e0b", fontSize: "1.3rem", fontWeight: 700 }}>
                  {"★".repeat(Math.round(doctor.avgRating || 0))}{"☆".repeat(5 - Math.round(doctor.avgRating || 0))}
                </div>
                <div style={{ fontFamily: "Poppins, sans-serif", color: "#555", fontSize: "0.85rem" }}>
                  {Number(doctor.avgRating || 0).toFixed(1)} / 5 ({doctor.reviewCount || 0} reviews)
                </div>
              </div>
              <div style={{ background: "#f0fff4", borderRadius: "10px", padding: "12px 20px", textAlign: "center" }}>
                <div style={{ color: "#10b981", fontSize: "1.5rem", fontWeight: 700 }}>₹{doctor.consultationFees}</div>
                <div style={{ fontFamily: "Poppins, sans-serif", color: "#555", fontSize: "0.85rem" }}>Consultation Fee</div>
              </div>
            </div>
            {doctor.bio && (
              <p style={{ fontFamily: "Poppins, sans-serif", color: "#444", marginTop: "16px",
                lineHeight: 1.6, fontSize: "0.92rem", maxWidth: "600px" }}>
                {doctor.bio}
              </p>
            )}
          </div>
          <div>
            {user?.role === "PATIENT" ? (
              <Link to={`/book-appointment?doctorId=${doctor.id}`}>
                <button style={{ padding: "14px 28px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                  color: "white", border: "none", borderRadius: "10px", cursor: "pointer",
                  fontFamily: "Poppins, sans-serif", fontWeight: 700, fontSize: "1rem",
                  transition: "transform 0.3s" }}
                  onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"}
                  onMouseLeave={e => e.currentTarget.style.transform = ""}>
                  📅 Book Appointment
                </button>
              </Link>
            ) : !user && (
              <Link to="/login">
                <button style={{ padding: "14px 28px", background: "#0a5cc2", color: "white",
                  border: "none", borderRadius: "10px", cursor: "pointer",
                  fontFamily: "Poppins, sans-serif", fontWeight: 700 }}>
                  Login to Book
                </button>
              </Link>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
          {/* Existing Reviews */}
          <div style={{ background: "white", borderRadius: "15px", padding: "28px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
            <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
              ⭐ Patient Reviews
            </h3>
            {reviews.length === 0 ? (
              <p style={{ color: "#999", fontFamily: "Poppins, sans-serif" }}>No reviews yet.</p>
            ) : reviews.slice(0, 5).map(r => (
              <div key={r.id} style={{ borderBottom: "1px solid #e8f4fd", paddingBottom: "14px", marginBottom: "14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600, color: "#333", fontSize: "0.9rem" }}>
                    {r.patientName}
                  </span>
                  <span style={{ color: "#f59e0b", fontSize: "0.9rem" }}>
                    {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}
                  </span>
                </div>
                {r.comment && (
                  <p style={{ color: "#555", fontFamily: "Poppins, sans-serif", fontSize: "0.85rem",
                    margin: "6px 0 0", lineHeight: 1.5 }}>
                    {r.comment}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Write Review */}
          {user?.role === "PATIENT" && (
            <div style={{ background: "white", borderRadius: "15px", padding: "28px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.1)" }}>
              <h3 style={{ fontFamily: "Poppins, sans-serif", color: "#0a5cc2", fontWeight: 700, marginBottom: "20px" }}>
                ✍️ Write a Review
              </h3>
              {reviewMsg && (
                <div style={{ background: reviewMsg.startsWith("✅") ? "#d1fae5" : "#fee2e2",
                  borderRadius: "8px", padding: "12px", marginBottom: "16px",
                  color: reviewMsg.startsWith("✅") ? "#065f46" : "#ef4444",
                  fontFamily: "Poppins, sans-serif", fontSize: "0.9rem" }}>
                  {reviewMsg}
                </div>
              )}
              <form onSubmit={handleReview}>
                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500,
                    marginBottom: "8px" }}>Rating</label>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <span key={star} onClick={() => setReview(r => ({ ...r, rating: star }))}
                        style={{ fontSize: "1.8rem", cursor: "pointer", transition: "transform 0.2s",
                          transform: star <= review.rating ? "scale(1.2)" : "scale(1)" }}>
                        {star <= review.rating ? "★" : "☆"}
                      </span>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "8px" }}>
                    Comment (optional)
                  </label>
                  <textarea value={review.comment} onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
                    rows={4} placeholder="Share your experience..."
                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #dee2e6",
                      fontFamily: "Poppins, sans-serif", resize: "none", boxSizing: "border-box" }} />
                </div>
                <button type="submit" disabled={submittingReview}
                  style={{ width: "100%", padding: "12px", background: "linear-gradient(90deg, #0a5cc2, #0077b6)",
                    color: "white", border: "none", borderRadius: "8px", cursor: "pointer",
                    fontFamily: "Poppins, sans-serif", fontWeight: 600 }}>
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
