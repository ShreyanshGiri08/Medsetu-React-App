export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-logo">
          <i className="fas fa-stethoscope"></i>
          <span>MedSetu</span>
        </div>
        <div className="footer-socials">
          <a href="#"><i className="fab fa-facebook-f"></i></a>
          <a href="#"><i className="fab fa-twitter"></i></a>
          <a href="#"><i className="fab fa-instagram"></i></a>
        </div>
        <p className="footer-note">
          © 2025 <strong>MedSetu</strong> | Crafted with &#128153; by <strong>Web Alchemists</strong>
        </p>
      </div>
    </footer>
  );
}
