import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ email: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const { data } = await api.post("/api/auth/login", form);
      login(data.data.token, {
        id: data.data.userId, name: data.data.name,
        email: data.data.email, role: data.data.role
      });
      const role = data.data.role;
      if (role === "DOCTOR")  navigate("/doctor/dashboard");
      else if (role === "ADMIN") navigate("/admin/dashboard");
      else navigate("/patient/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally { setLoading(false); }
  };

  return (
    <>
      <Navbar />
      <div className="register-section py-5" style={{ minHeight: "calc(100vh - 130px)" }}>
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-md-6 col-lg-5">

              <div className="text-center mb-4">
                <h2 className="section-title">Welcome Back</h2>
                <p className="text-muted">Sign in to your MedSetu account</p>
              </div>

              <form onSubmit={submit} className="p-4 shadow-sm">
                {error && (
                  <div className="alert alert-danger py-2 small">{error}</div>
                )}

                <div className="mb-3">
                  <label className="form-label fw-semibold">Email Address</label>
                  <input className="form-control" type="email" name="email"
                    value={form.email} onChange={handle}
                    placeholder="Enter your email" required autoFocus />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Password</label>
                  <input className="form-control" type="password" name="password"
                    value={form.password} onChange={handle}
                    placeholder="Enter your password" required />
                  <div className="text-end mt-1">
                    <Link to="/forgot-password" className="small"
                      style={{ color: "#0a5cc2" }}>
                      Forgot password?
                    </Link>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary w-100 py-2 fw-semibold"
                  disabled={loading}>
                  {loading ? "Signing in..." : "Sign In"}
                </button>

                <p className="text-center mt-3 small mb-0">
                  Don't have an account?{" "}
                  <Link to="/register" style={{ color: "#0a5cc2", fontWeight: 600 }}>Register here</Link>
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
