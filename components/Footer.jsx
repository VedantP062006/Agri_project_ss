import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h3><i className="fas fa-leaf"></i> R.N. Agritech Services</h3>
            <p>Transforming outdoor spaces into beautiful, sustainable green environments with professional landscape gardening and agricultural consultancy services.</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/service">Services</Link></li>
              <li><Link href="/plants">Plants & Materials</Link></li>
              <li><Link href="/contact">Contact</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Our Services</h4>
            <ul>
              <li>Landscape Gardening</li>
              <li>Plantation Work</li>
              <li>Agricultural Consultancy</li>
              <li>Pest Control Services</li>
              <li>Horticultural Materials</li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact Us</h4>
            <ul>
              <li><i className="fas fa-phone"></i> +91 9422009218</li>
              <li><i className="fas fa-phone"></i> +91 8087835888</li>
              <li><i className="fas fa-envelope"></i> shinden53@yahoo.in</li>
              <li><i className="fas fa-map-marker-alt"></i> Pune - 411028</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} R.N. Agritech Services. All rights reserved.</p>
         </div>
      </div>
    </footer>
  );
}