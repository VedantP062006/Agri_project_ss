export default function Home() {
  return (
    <>
      <section className="hero" id="home">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Transform Your Space with Nature</h1>
          <p className="hero-subtitle">Professional Landscape Gardening & Agricultural Consultancy Services in Pune</p>
          <div className="hero-buttons">
            <a href="/service" className="btn btn-primary">Our Services</a>
            <a href="/contact" className="btn btn-secondary">Get in Touch</a>
          </div>
        </div>
        <div className="scroll-indicator">
          <i className="fas fa-chevron-down"></i>
        </div>
      </section>

      {/* Put the rest of your home.html content (About summary, Services grid, Plants preview) here */}
    </>
  );
}