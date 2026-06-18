export default function ServicesPage() {
  return (
    <section className="services" id="services" style={{ padding: '60px 0' }}>
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Our Services</h2>
          <div className="title-underline"></div>
          <p className="section-subtitle">Comprehensive Solutions for All Your Landscaping Needs</p>
        </div>

        <div className="services-grid">
          {/* Landscape Gardening */}
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-tree"></i>
            </div>
            <h3>Landscape Gardening</h3>
            <p>
              Complete landscape development and maintenance services, from design to execution. 
              We create stunning outdoor spaces tailored to your vision.
            </p>
            <ul className="service-list">
              <li>Garden Design & Planning</li>
              <li>Landscape Development</li>
              <li>Ongoing Maintenance</li>
              <li>Soil Preparation & Leveling</li>
            </ul>
          </div>

          {/* Plantation Work */}
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-seedling"></i>
            </div>
            <h3>Plantation Work</h3>
            <p>
              Expert plantation services with skilled labor for all types of plants, trees, and creepers. 
              We ensure proper planting techniques for optimal growth.
            </p>
            <ul className="service-list">
              <li>Plant Selection & Sourcing</li>
              <li>Professional Planting</li>
              <li>Vermicompost Application</li>
              <li>Initial Care & Support</li>
            </ul>
          </div>

          {/* Agricultural Consultancy */}
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <h3>Agricultural Consultancy</h3>
            <p>
              Professional advice and guidance on agricultural and horticultural matters to help you make 
              informed decisions for your projects.
            </p>
            <ul className="service-list">
              <li>Crop Planning & Selection</li>
              <li>Soil Analysis</li>
              <li>Irrigation Solutions</li>
              <li>Growth Optimization</li>
            </ul>
          </div>

          {/* Pest Control Services */}
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-bug"></i>
            </div>
            <h3>Pest Control Services</h3>
            <p>
              Specialized pest management services to protect your plants and gardens from harmful pests and 
              diseases using safe, effective methods.
            </p>
            <ul className="service-list">
              <li>Pest Identification</li>
              <li>Treatment & Control</li>
              <li>Preventive Measures</li>
              <li>Organic Solutions</li>
            </ul>
          </div>

          {/* Horticultural Materials */}
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-box-open"></i>
            </div>
            <h3>Horticultural Materials</h3>
            <p>
              Wide range of high-quality horticultural materials including plants, soil, fertilizers, and other 
              essential supplies for your gardening needs.
            </p>
            <ul className="service-list">
              <li>Premium Garden Soil</li>
              <li>Organic Fertilizers</li>
              <li>Quality Seeds</li>
              <li>Pest Control Products</li>
            </ul>
          </div>

          {/* Plants & Trees Supply */}
          <div className="service-card">
            <div className="service-icon">
              <i className="fas fa-spa"></i>
            </div>
            <h3>Plants & Trees Supply</h3>
            <p>
              Extensive collection of ornamental plants, palms, trees, shrubs, and creepers in various sizes to 
              beautify any landscape.
            </p>
            <ul className="service-list">
              <li>Ornamental Plants</li>
              <li>Palm Varieties</li>
              <li>Flowering Plants</li>
              <li>Ground Cover Creepers</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}