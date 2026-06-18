import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="navbar" id="navbar">
      <div className="container">
        <Link href="/" className="nav-brand">
          <i className="fas fa-leaf"></i>
          <span>R.N. Agritech Services</span>
        </Link>
        <ul className="nav-menu" id="navMenu">
          <li><Link href="/" className="nav-link">Home</Link></li>
          <li><Link href="/about" className="nav-link">About</Link></li>
          <li><Link href="/service" className="nav-link">Services</Link></li>
          <li><Link href="/plants" className="nav-link">Store</Link></li>
          <li><Link href="/contact" className="nav-link">Contacts</Link></li>
          <li><Link href="/blog" className="nav-link">Blog</Link></li>
        </ul>
        <div className="nav-icons">
          <Link href="/login" className="nav-icon" title="Login / Register">
            <i className="fas fa-user-circle"></i>
          </Link>
          <div className="nav-icon" id="cartToggle" title="View Cart">
            <i className="fas fa-shopping-cart"></i>
            <span className="cart-count" id="cartCount">0</span>
          </div>
        </div>
      </div>
    </nav>
  );
}