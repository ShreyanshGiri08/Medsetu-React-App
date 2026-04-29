import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", phone: "", password: "", confirmPassword: "", role: "PATIENT"
  });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match."); return;
    }
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/register", {
        name: form.name, email: form.email, phone: form.phone,
        password: form.password, role: form.role
      });
      login(data.data.token, {
        id: data.data.userId, name: data.data.name,
        email: data.data.email, role: data.data.role
      });
      const role = data.data.role;
      if (role === "DOCTOR")  navigate("/doctor/dashboard");
      else if (role === "ADMIN") navigate("/admin/dashboard");
      else navigate("/patient/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <>
      <Navbar />
      <div className="register-section py-5" style={{ minHeight: "calc(100vh - 130px)" }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-7 col-lg-6">

              <div className="text-center mb-4">
                <h2 className="section-title">Create Your Account</h2>
                <p className="text-muted">Join MedSetu — your healthcare companion</p>
              </div>

              <form onSubmit={submit} className="p-4 shadow-sm">
                {error && (
                  <div className="alert alert-danger py-2 small">{error}</div>
                )}

                {/* Role Selection */}
                <div className="mb-3">
                  <label className="form-label fw-semibold">I am registering as</label>
                  <div className="d-flex gap-3">
                    {["PATIENT", "DOCTOR"].map(r => (
                      <div key={r} className="form-check">
                        <input className="form-check-input" type="radio" name="role"
                          id={`role-${r}`} value={r} checked={form.role === r}
                          onChange={handle} />
                        <label className="form-check-label fw-semibold" htmlFor={`role-${r}`}
                          style={{ color: form.role === r ? "#0a5cc2" : "#666" }}>
                          {r === "PATIENT" ? "Patient" : "Doctor"}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Full Name</label>
                  <input className="form-control" name="name" value={form.name}
                    onChange={handle} placeholder="Enter your full name" required />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input className="form-control" type="email" name="email" value={form.email}
                    onChange={handle} placeholder="Enter your email" required />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Phone Number</label>
                  <input className="form-control" name="phone" value={form.phone}
                    onChange={handle} placeholder="+91 9XXXXXXXXX" />
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Password</label>
                    <input className="form-control" type="password" name="password"
                      value={form.password} onChange={handle}
                      placeholder="Min 6 characters" required minLength={6} />
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Confirm Password</label>
                    <input className="form-control" type="password" name="confirmPassword"
                      value={form.confirmPassword} onChange={handle}
                      placeholder="Re-enter password" required />
                  </div>
                </div>

                {form.role === "DOCTOR" && (
                  <div className="alert alert-info small py-2 mb-3">
                    ℹ️ Doctor accounts require admin approval before you can accept appointments.
                  </div>
                )}

                <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold"
                  disabled={loading}>
                  {loading ? "Creating Account..." : "Create Account"}
                </button>

                <p className="text-center mt-3 small mb-0">
                  Already have an account?{" "}
                  <Link to="/login" style={{ color: "#0a5cc2", fontWeight: 600 }}>Login here</Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
