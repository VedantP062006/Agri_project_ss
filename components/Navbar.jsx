'use client';

import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useCart, useNotif } from '@/lib/providers';

export default function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { cartCount, setCartOpen } = useCart();
  const { notifs, unreadCount, markAllRead, dismissNotif } = useNotif();

  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Check if admin is logged in
  useEffect(() => {
    const checkAdmin = () => {
      setIsAdmin(!!localStorage.getItem('admin_token'));
    };
    checkAdmin();
    window.addEventListener('storage', checkAdmin);
    return () => window.removeEventListener('storage', checkAdmin);
  }, []);

  const notifRef = useRef(null);
  const userRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleBellClick = () => {
    setNotifOpen((prev) => !prev);
    setUserMenuOpen(false);
    if (!notifOpen) markAllRead();
  };

  const handleUserClick = () => {
    setUserMenuOpen((prev) => !prev);
    setNotifOpen(false);
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    router.push('/');
  };

  // Generate initials from name
  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <nav className="navbar" id="navbar">
      <div className="container">
        <Link href="/" className="nav-brand">
          <i className="fas fa-leaf" />
          <span>R.N. Agritech Services</span>
        </Link>

        {/* Hamburger */}
        <button
          className={`hamburger ${mobileOpen ? 'active' : ''}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>

        <ul className={`nav-menu ${mobileOpen ? 'nav-open' : ''}`} id="navMenu">
          <li><Link href="/" className="nav-link" onClick={() => setMobileOpen(false)}>Home</Link></li>
          <li><Link href="/about" className="nav-link" onClick={() => setMobileOpen(false)}>About</Link></li>
          <li><Link href="/service" className="nav-link" onClick={() => setMobileOpen(false)}>Services</Link></li>
          <li><Link href="/plants" className="nav-link" onClick={() => setMobileOpen(false)}>Store</Link></li>
          <li><Link href="/contact" className="nav-link" onClick={() => setMobileOpen(false)}>Contact</Link></li>
        </ul>

        <div className="nav-icons">

          {/* ── Admin Dashboard Button ─────────────── */}
          {isAdmin && (
            <Link
              href="/admin/dashboard"
              className="nav-admin-dashboard-btn"
              title="Admin Dashboard"
            >
              <i className="fas fa-tachometer-alt" />
              <span>Dashboard</span>
            </Link>
          )}

          {/* ── Notification Bell ──────────────────────── */}
          <div className="nav-icon-wrapper" ref={notifRef}>
            <button
              className="nav-icon nav-icon-btn"
              title="Notifications"
              onClick={handleBellClick}
              aria-label="Notifications"
            >
              <i className="fas fa-bell" />
              {unreadCount > 0 && <span className="icon-badge">{unreadCount}</span>}
            </button>

            {notifOpen && (
              <div className="dropdown-panel notif-dropdown">
                <div className="dp-header">
                  <span className="dp-title"><i className="fas fa-bell" /> Notifications</span>
                  {notifs.length > 0 && (
                    <button className="dp-clear-btn" onClick={() => notifs.forEach((n) => dismissNotif(n.id))}>
                      Clear all
                    </button>
                  )}
                </div>

                <div className="dp-body">
                  {notifs.length === 0 ? (
                    <div className="dp-empty">
                      <i className="fas fa-bell-slash" />
                      <p>All caught up!</p>
                    </div>
                  ) : (
                    notifs.slice(0, 4).map((n) => (
                      <div key={n.id} className={`notif-row ${n.read ? 'read' : 'unread'}`}>
                        <span className="notif-dot" />
                        <div className="notif-row-body">
                          <p className="notif-row-msg">{n.message}</p>
                          <span className="notif-row-time">{n.time}</span>
                        </div>
                        <button className="notif-dismiss-btn" onClick={() => dismissNotif(n.id)} aria-label="Dismiss">×</button>
                      </div>
                    ))
                  )}
                </div>

                <Link href="/notifications" className="dp-footer-link" onClick={() => setNotifOpen(false)}>
                  View all notifications <i className="fas fa-arrow-right" />
                </Link>
              </div>
            )}
          </div>

          {/* ── Cart ───────────────────────────────────── */}
          <button
            className="nav-icon nav-icon-btn"
            id="cartToggle"
            title="View Cart"
            onClick={() => setCartOpen(true)}
            aria-label="Cart"
          >
            <i className="fas fa-shopping-cart" />
            {cartCount > 0 && <span className="icon-badge">{cartCount}</span>}
          </button>

          {/* ── User / Profile ─────────────────────────── */}
          <div className="nav-icon-wrapper" ref={userRef}>
            {user ? (
              <>
                <button
                  className="nav-avatar-btn"
                  onClick={handleUserClick}
                  title={user.name}
                  aria-label="User menu"
                  aria-expanded={userMenuOpen}
                >
                  <span className="nav-avatar-initials">{getInitials(user.name)}</span>
                  <span className="nav-avatar-ring" />
                </button>

                {userMenuOpen && (
                  <div className="dropdown-panel user-dropdown-panel">
                    {/* Avatar header */}
                    <div className="udp-header">
                      <div className="udp-avatar">{getInitials(user.name)}</div>
                      <div>
                        <p className="udp-name">{user.name}</p>
                        <p className="udp-email">{user.email}</p>
                      </div>
                    </div>

                    {/* Links */}
                    <nav className="udp-links">
                      <Link href="/notifications" className="udp-link" onClick={() => setUserMenuOpen(false)}>
                        <i className="fas fa-bell" />
                        <span>Notifications</span>
                        {unreadCount > 0 && <span className="udp-badge">{unreadCount}</span>}
                      </Link>
                      <button className="udp-link" onClick={() => { setCartOpen(true); setUserMenuOpen(false); }}>
                        <i className="fas fa-shopping-cart" />
                        <span>My Cart</span>
                        {cartCount > 0 && <span className="udp-badge">{cartCount}</span>}
                      </button>
                    </nav>

                    <div className="udp-divider" />

                    <button className="udp-logout-btn" onClick={handleLogout}>
                      <i className="fas fa-sign-out-alt" />
                      Sign Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link href="/login" className="nav-login-btn" title="Sign In" aria-label="Sign in">
                <i className="fas fa-user" />
                <span>Sign In</span>
              </Link>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}