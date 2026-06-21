'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

export default function AdminDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [stats, setStats] = useState({ products: 0, orders: 0, revenue: 0, pending: 0, enquiries: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      router.push('/admin');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, ordRes, enqRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/admin/orders'),
        fetch('/api/admin/enquiries'),
      ]);
      const prodData = await prodRes.json();
      const ordData = await ordRes.json();
      const enqData = await enqRes.json();

      const orders = ordData.orders || [];
      const revenue = orders.reduce((sum, o) => sum + (o.grandTotal || 0), 0);
      const pending = orders.filter((o) => o.deliveryStatus === 'Processing' || o.deliveryStatus === 'Shipped').length;

      setStats({
        products: (prodData.products || []).length,
        orders: orders.length,
        revenue,
        pending,
        enquiries: (enqData.enquiries || []).length,
      });
      setRecentOrders(orders.slice(0, 5));
    } catch (err) {
      console.error('Dashboard fetch error:', err);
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

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'Processing': return 'admin-badge-warning';
      case 'Shipped': return 'admin-badge-info';
      case 'Delivered': return 'admin-badge-success';
      case 'Cancelled': return 'admin-badge-danger';
      case 'Pending': return 'admin-badge-warning';
      case 'Verifying': return 'admin-badge-info';
      case 'Verified': return 'admin-badge-success';
      case 'Failed': return 'admin-badge-danger';
      default: return 'admin-badge-default';
    }
  };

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
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-item ${pathname === item.href ? 'active' : ''}`}
            >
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

      {/* Main content */}
      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button className="admin-mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <i className="fas fa-bars"></i>
            </button>
            <h1>Dashboard</h1>
          </div>
          <div className="admin-topbar-right">
            <span className="admin-greeting">Welcome, Admin</span>
            <div className="admin-avatar">
              <i className="fas fa-user-shield"></i>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner-lg"></div>
              <p>Loading dashboard...</p>
            </div>
          ) : (
            <>
              {/* Stats cards */}
              <div className="admin-stats-grid">
                <div className="admin-stat-card admin-stat-green">
                  <div className="admin-stat-icon">
                    <i className="fas fa-seedling"></i>
                  </div>
                  <div className="admin-stat-info">
                    <h3>{stats.products}</h3>
                    <p>Total Products</p>
                  </div>
                </div>

                <div className="admin-stat-card admin-stat-blue">
                  <div className="admin-stat-icon">
                    <i className="fas fa-shopping-bag"></i>
                  </div>
                  <div className="admin-stat-info">
                    <h3>{stats.orders}</h3>
                    <p>Total Orders</p>
                  </div>
                </div>

                <div className="admin-stat-card admin-stat-orange">
                  <div className="admin-stat-icon">
                    <i className="fas fa-truck"></i>
                  </div>
                  <div className="admin-stat-info">
                    <h3>{stats.pending}</h3>
                    <p>Pending Deliveries</p>
                  </div>
                </div>

                <div className="admin-stat-card admin-stat-purple">
                  <div className="admin-stat-icon">
                    <i className="fas fa-rupee-sign"></i>
                  </div>
                  <div className="admin-stat-info">
                    <h3>₹{stats.revenue.toLocaleString()}</h3>
                    <p>Total Revenue</p>
                  </div>
                </div>

                <div className="admin-stat-card admin-stat-teal">
                  <div className="admin-stat-icon">
                    <i className="fas fa-envelope-open-text"></i>
                  </div>
                  <div className="admin-stat-info">
                    <h3>{stats.enquiries}</h3>
                    <p>Enquiries</p>
                  </div>
                </div>
              </div>

              {/* Recent Orders */}
              <div className="admin-card">
                <div className="admin-card-header">
                  <h2><i className="fas fa-clock"></i> Recent Orders</h2>
                  <Link href="/admin/orders" className="admin-view-all">View All →</Link>
                </div>
                {recentOrders.length === 0 ? (
                  <div className="admin-empty-state">
                    <i className="fas fa-inbox"></i>
                    <p>No orders yet. Orders will appear here once customers place them.</p>
                  </div>
                ) : (
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Total</th>
                          <th>Payment</th>
                          <th>Delivery</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((order) => (
                          <tr key={order.id}>
                            <td className="admin-order-id">#{String(order.id).slice(-6)}</td>
                            <td>
                              <div className="admin-customer-cell">
                                <strong>{order.customerName}</strong>
                                <small>{order.phone}</small>
                              </div>
                            </td>
                            <td>{(order.items || []).length} item(s)</td>
                            <td className="admin-amount">₹{(order.grandTotal || 0).toLocaleString()}</td>
                            <td>
                              <span className={`admin-badge ${getStatusBadgeClass(order.paymentStatus)}`}>
                                {order.paymentStatus}
                              </span>
                            </td>
                            <td>
                              <span className={`admin-badge ${getStatusBadgeClass(order.deliveryStatus)}`}>
                                {order.deliveryStatus}
                              </span>
                            </td>
                            <td className="admin-date">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
