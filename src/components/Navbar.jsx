import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashboardLink = () => {
    if (!user) return null;
    const paths = { PATIENT: '/patient/dashboard', DOCTOR: '/doctor/dashboard', ADMIN: '/admin/dashboard' };
    return paths[user.role];
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <i className="fas fa-stethoscope"></i>
        <span className="brand">MedSetu</span>
      </div>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/find-doctors">Find Doctors</Link></li>
        {token && <li><Link to="/notifications">Notifications</Link></li>}
        {token && user?.role === 'PATIENT' && (
          <>
            <li><Link to="/book-appointment">Book Appointment</Link></li>
            <li><Link to="/patient/chat">AI Chat</Link></li>
          </>
        )}
        {token && user?.role === 'DOCTOR' && (
          <li><Link to="/doctor/slots">My Slots</Link></li>
        )}
        {token ? (
          <>
            <li><Link to={dashboardLink()}>Dashboard</Link></li>
            <li>
              <button onClick={handleLogout} style={{
                background: 'rgba(255,255,255,0.15)', color: '#fff',
                border: '1px solid rgba(255,255,255,0.3)', borderRadius: '6px',
                padding: '4px 14px', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                fontSize: '0.95rem', fontWeight: 500, transition: '0.3s'
              }}>
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li><Link to="/login">Login</Link></li>
            <li><Link to="/register">Register</Link></li>
          </>
        )}
      </ul>
    </nav>
  );
}
