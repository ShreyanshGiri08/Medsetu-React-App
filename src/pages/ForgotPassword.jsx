import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1=email, 2=reset
  const [email, setEmail] = useState("");
  const [form, setForm] = useState({ otp: "", newPassword: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const { data } = await api.post("/api/auth/forgot-password", { email });
      if (data.success) { setStep(2); setSuccess("OTP sent to your email!"); }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP.");
    } finally { setLoading(false); }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setSuccess("");
    try {
      const { data } = await api.post("/api/auth/reset-password", { email, ...form });
      if (data.success) { setSuccess("Password reset! You can now login."); setStep(3); }
    } catch (err) {
      setError(err.response?.data?.message || "Reset failed. Check your OTP.");
    } finally { setLoading(false); }
  };

  const boxStyle = {
    background: "white", borderRadius: "15px", padding: "48px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.15)", width: "100%", maxWidth: "440px"
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #92bef4 0%, #caf0f8 100%)" }}>
      <Navbar />
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "80px 20px" }}>
        <div style={boxStyle}>
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <div style={{ fontSize: "2.5rem" }}>🔐</div>
            <h2 style={{ color: "#0a5cc2", fontFamily: "Montserrat, sans-serif", fontWeight: 700 }}>
              {step === 3 ? "Done!" : "Reset Password"}
            </h2>
          </div>

          {error && <div style={{ background: "#fff3f3", border: "1px solid #f5c2c7", borderRadius: "8px",
            padding: "12px", marginBottom: "16px", color: "#842029", fontFamily: "Poppins, sans-serif",
            fontSize: "0.9rem", textAlign: "center" }}>{error}</div>}

          {success && <div style={{ background: "#d1fae5", border: "1px solid #6ee7b7", borderRadius: "8px",
            padding: "12px", marginBottom: "16px", color: "#065f46", fontFamily: "Poppins, sans-serif",
            fontSize: "0.9rem", textAlign: "center" }}>{success}</div>}

          {step === 1 && (
            <form onSubmit={handleSendOtp}>
              <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px" }}>
                Email Address
              </label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #dee2e6",
                  fontFamily: "Poppins, sans-serif", boxSizing: "border-box", marginBottom: "20px" }} />
              <button type="submit" disabled={loading}
                style={{ width: "100%", padding: "14px", borderRadius: "8px",
                  background: "linear-gradient(90deg, #0a5cc2, #0077b6)", color: "white",
                  border: "none", fontFamily: "Poppins, sans-serif", fontWeight: 600, cursor: "pointer" }}>
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleReset}>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px" }}>OTP Code</label>
                <input type="text" value={form.otp} onChange={e => setForm({ ...form, otp: e.target.value })} required
                  placeholder="6-digit OTP from email"
                  style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
              <div style={{ marginBottom: "24px" }}>
                <label style={{ display: "block", fontFamily: "Poppins, sans-serif", fontWeight: 500, marginBottom: "6px" }}>New Password</label>
                <input type="password" value={form.newPassword} onChange={e => setForm({ ...form, newPassword: e.target.value })} required
                  placeholder="Min. 6 characters"
                  style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid #dee2e6",
                    fontFamily: "Poppins, sans-serif", boxSizing: "border-box" }} />
              </div>
              <button type="submit" disabled={loading}
                style={{ width: "100%", padding: "14px", borderRadius: "8px",
                  background: "linear-gradient(90deg, #0a5cc2, #0077b6)", color: "white",
                  border: "none", fontFamily: "Poppins, sans-serif", fontWeight: 600, cursor: "pointer" }}>
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}

          {step === 3 && (
            <div style={{ textAlign: "center" }}>
              <p style={{ fontFamily: "Poppins, sans-serif", color: "#333" }}>Your password has been reset successfully.</p>
              <Link to="/login" style={{ display: "inline-block", marginTop: "16px", padding: "12px 28px",
                background: "#0a5cc2", color: "white", borderRadius: "8px",
                fontFamily: "Poppins, sans-serif", fontWeight: 600, textDecoration: "none" }}>
                Go to Login
              </Link>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
