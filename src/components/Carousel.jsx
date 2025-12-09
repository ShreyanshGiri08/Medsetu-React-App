export default function Carousel() {
  return (
    <section
      id="medsetuCarousel"
      className="carousel slide carousel-fade"
      data-bs-ride="carousel"
      data-bs-interval="3000"
    >
      <div className="carousel-inner">
        <div className="carousel-item active">
          <img src="hero1.jpg" className="d-block w-100" alt="Indian doctor consultation" />
          <div className="carousel-caption">
            <h2>MedSetu — India’s Healthcare Bridge</h2>
            <p>Connecting patients and trusted doctors across every city.</p>
          </div>
        </div>
        <div className="carousel-item">
          <img src="hero2.jpg" className="d-block w-100" alt="Online consultation India" />
          <div className="carousel-caption">
            <h2>Consult from Home, with Confidence</h2>
            <p>Video, chat, or in-person — your comfort, your choice.</p>
          </div>
        </div>
        <div className="carousel-item">
          <img src="hero3.jpg" className="d-block w-100" alt="Doctor with patient India" />
          <div className="carousel-caption">
            <h2>Trusted Doctors, Real Reviews</h2>
            <p>Check ratings, read experiences, and choose the right care.</p>
          </div>
        </div>
        <div className="carousel-item">
          <img src="hero4.jpg" className="d-block w-100" alt="Doctor team India" />
          <div className="carousel-caption">
            <h2>Expert Specialists. Verified Credentials.</h2>
            <p>Our doctors are screened for quality, empathy, and expertise.</p>
          </div>
        </div>
        <div className="carousel-item">
          <img src="hero5.jpg" className="d-block w-100" alt="Healthy family India" />
          <div className="carousel-caption">
            <h2>Your Health, Our Promise</h2>
            <p>Building a healthier, connected India — one consult at a time.</p>
          </div>
        </div>
      </div>
      <button className="carousel-control-prev" type="button" data-bs-target="#medsetuCarousel" data-bs-slide="prev">
        <span className="carousel-control-prev-icon"></span>
      </button>
      <button className="carousel-control-next" type="button" data-bs-target="#medsetuCarousel" data-bs-slide="next">
        <span className="carousel-control-next-icon"></span>
      </button>
    </section>
  );
}
