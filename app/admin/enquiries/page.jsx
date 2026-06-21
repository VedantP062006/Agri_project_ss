'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function AdminEnquiriesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedEnquiry, setExpandedEnquiry] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('admin_token')) {
      router.push('/admin');
      return;
    }
    fetchEnquiries();
  }, []);

  const fetchEnquiries = async () => {
    try {
      const res = await fetch('/api/admin/enquiries');
      const data = await res.json();
      setEnquiries(data.enquiries || []);
    } catch (err) {
      console.error('Failed to fetch enquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    router.push('/admin');
  };

  const navItems = [
    { href: '/admin/dashboard', icon: 'fas fa-th-large', label: 'Dashboard' },
    { href: '/admin/products', icon: 'fas fa-seedling', label: 'Products' },
    { href: '/admin/orders', icon: 'fas fa-shopping-bag', label: 'Orders' },
    { href: '/admin/enquiries', icon: 'fas fa-envelope-open-text', label: 'Enquiries' },
  ];

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">
            <i className="fas fa-leaf"></i>
            {sidebarOpen && <span>R.N. Agritech</span>}
          </div>
          <button className="admin-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className={`fas ${sidebarOpen ? 'fa-chevron-left' : 'fa-chevron-right'}`}></i>
          </button>
        </div>
        <nav className="admin-sidebar-nav">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={`admin-nav-item ${pathname === item.href ? 'active' : ''}`}>
              <i className={item.icon}></i>
              {sidebarOpen && <span>{item.label}</span>}
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <button className="admin-nav-item admin-logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button className="admin-mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className="fas fa-bars"></i>
            </button>
            <h1>Contact Enquiries</h1>
          </div>
          <div className="admin-topbar-right">
            <span className="admin-order-count">{enquiries.length} enquir{enquiries.length === 1 ? 'y' : 'ies'}</span>
          </div>
        </header>

        <div className="admin-content">
          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner-lg"></div>
              <p>Loading enquiries...</p>
            </div>
          ) : enquiries.length === 0 ? (
            <div className="admin-empty-state">
              <i className="fas fa-envelope-open"></i>
              <h3>No Enquiries Yet</h3>
              <p>Customer messages from the Contact Us form will appear here.</p>
            </div>
          ) : (
            <div className="admin-enquiries-list">
              {enquiries.map((enq) => (
                <div
                  key={enq.id}
                  className={`admin-enquiry-card ${expandedEnquiry === enq.id ? 'expanded' : ''}`}
                >
                  <div
                    className="admin-enquiry-header"
                    onClick={() => setExpandedEnquiry(expandedEnquiry === enq.id ? null : enq.id)}
                  >
                    <div className="admin-enquiry-header-left">
                      <div className="admin-enquiry-avatar">
                        <i className="fas fa-user"></i>
                      </div>
                      <div className="admin-enquiry-meta">
                        <strong>{enq.name}</strong>
                        <small>{enq.email}</small>
                      </div>
                    </div>
                    <div className="admin-enquiry-header-right">
                      <span className="admin-enquiry-subject">{enq.subject}</span>
                      <span className="admin-enquiry-date">
                        {new Date(enq.receivedAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric',
                        })}
                      </span>
                      <i className={`fas fa-chevron-${expandedEnquiry === enq.id ? 'up' : 'down'} admin-expand-icon`}></i>
                    </div>
                  </div>

                  {expandedEnquiry === enq.id && (
                    <div className="admin-enquiry-body">
                      <div className="admin-enquiry-detail-row">
                        <span><i className="fas fa-phone"></i> Phone:</span>
                        <span>{enq.phone}</span>
                      </div>
                      <div className="admin-enquiry-detail-row">
                        <span><i className="fas fa-envelope"></i> Email:</span>
                        <span>{enq.email}</span>
                      </div>
                      <div className="admin-enquiry-detail-row">
                        <span><i className="fas fa-tag"></i> Subject:</span>
                        <span>{enq.subject}</span>
                      </div>
                      <div className="admin-enquiry-message">
                        <h4><i className="fas fa-comment-alt"></i> Message</h4>
                        <p>{enq.message}</p>
                      </div>
                      <div className="admin-enquiry-timestamp">
                        <i className="fas fa-clock"></i> Received on {new Date(enq.receivedAt).toLocaleString('en-IN')}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
