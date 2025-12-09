import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-left">
        <i className="fas fa-stethoscope"></i>
        <span className="brand">MedSetu</span>
      </div>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/find-doctors">Find Doctors</Link></li>
        <li><a href="#">Symptoms</a></li>
        <li><Link to="/book-consultation">Book Consultation</Link></li>
        <li><a href="#header">About</a></li>
        <li><Link to="/book-consultation">Contact</Link></li>
      </ul>
    </nav>
  );
}
