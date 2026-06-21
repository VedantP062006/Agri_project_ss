'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const DELIVERY_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Pending', 'Verifying', 'Verified', 'Failed'];

export default function AdminOrdersPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('All');
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem('admin_token')) {
      router.push('/admin');
      return;
    }
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, field, value) => {
    try {
      const body = { id: orderId };
      if (field === 'delivery') body.deliveryStatus = value;
      if (field === 'payment') body.paymentStatus = value;
      if (field === 'deliveryDate') body.deliveryDate = value;
      if (field === 'cancellationReason') body.cancellationReason = value;

      const res = await fetch('/api/admin/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.ok) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      }
    } catch (err) {
      console.error('Update order error:', err);
    }
  };

  const filteredOrders = filterStatus === 'All'
    ? orders
    : orders.filter((o) => o.deliveryStatus === filterStatus);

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
            <h1>Orders & Delivery Tracking</h1>
          </div>
          <div className="admin-topbar-right">
            <span className="admin-order-count">{orders.length} order(s)</span>
          </div>
        </header>

        <div className="admin-content">
          {/* Filter tabs */}
          <div className="admin-tabs">
            {['All', ...DELIVERY_STATUSES].map((status) => (
              <button
                key={status}
                className={`admin-tab ${filterStatus === status ? 'active' : ''}`}
                onClick={() => setFilterStatus(status)}
              >
                {status}
                <span className="admin-tab-count">
                  {status === 'All' ? orders.length : orders.filter((o) => o.deliveryStatus === status).length}
                </span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner-lg"></div>
              <p>Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-empty-state">
              <i className="fas fa-inbox"></i>
              <h3>No Orders Found</h3>
              <p>Orders from customer checkouts will appear here.</p>
            </div>
          ) : (
            <div className="admin-orders-list">
              {filteredOrders.map((order) => (
                <div key={order.id} className={`admin-order-card ${expandedOrder === order.id ? 'expanded' : ''}`}>
                  <div className="admin-order-header" onClick={() => setExpandedOrder(expandedOrder === order.id ? null : order.id)}>
                    <div className="admin-order-header-left">
                      <span className="admin-order-id">#{String(order.id).slice(-6)}</span>
                      <div className="admin-order-customer">
                        <strong>{order.customerName}</strong>
                        <small><i className="fas fa-phone"></i> {order.phone}</small>
                      </div>
                    </div>
                    <div className="admin-order-header-right">
                      <span className="admin-order-total">₹{(order.grandTotal || 0).toLocaleString()}</span>
                      <span className={`admin-badge ${getStatusBadgeClass(order.deliveryStatus)}`}>{order.deliveryStatus}</span>
                      <span className={`admin-badge ${getStatusBadgeClass(order.paymentStatus)}`}>{order.paymentStatus}</span>
                      <i className={`fas fa-chevron-${expandedOrder === order.id ? 'up' : 'down'} admin-expand-icon`}></i>
                    </div>
                  </div>

                  {expandedOrder === order.id && (
                    <div className="admin-order-details">
                      <div className="admin-order-detail-grid">
                        {/* Items */}
                        <div className="admin-order-section">
                          <h4><i className="fas fa-shopping-cart"></i> Items Ordered</h4>
                          <ul className="admin-order-items">
                            {(order.items || []).map((item, idx) => (
                              <li key={idx}>
                                <span>{item.name} × {item.qty}</span>
                                <span>₹{(item.price * item.qty).toLocaleString()}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="admin-order-totals">
                            <div><span>Subtotal:</span><span>₹{(order.subtotal || 0).toLocaleString()}</span></div>
                            <div><span>Shipping:</span><span>{order.shipping === 0 ? 'FREE' : `₹${order.shipping}`}</span></div>
                            <div className="admin-order-grand"><span>Grand Total:</span><span>₹{(order.grandTotal || 0).toLocaleString()}</span></div>
                          </div>
                        </div>

                        {/* Delivery info */}
                        <div className="admin-order-section">
                          <h4><i className="fas fa-map-marker-alt"></i> Delivery Address</h4>
                          <p>{order.address}</p>
                          {order.notes && <p className="admin-order-notes"><strong>Notes:</strong> {order.notes}</p>}
                          {order.deliveryDate && (
                            <p><strong>Scheduled Delivery:</strong> {new Date(order.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                          )}
                          {order.deliveryStatus === 'Cancelled' && order.cancellationReason && (
                            <p className="admin-order-notes" style={{ color: '#ef4444', borderLeftColor: '#ef4444', backgroundColor: '#fef2f2' }}>
                              <strong>Cancellation Reason:</strong> {order.cancellationReason}
                            </p>
                          )}
                          <p><strong>Payment Method:</strong> {order.paymentMethod === 'upi' ? 'UPI' : 'Cash on Delivery'}</p>
                          {order.upiTxnId && <p><strong>UPI Txn ID:</strong> {order.upiTxnId}</p>}
                          <p><strong>Ordered:</strong> {new Date(order.createdAt).toLocaleString('en-IN')}</p>
                        </div>

                        {/* Status controls */}
                        <div className="admin-order-section">
                          <h4><i className="fas fa-sliders-h"></i> Update Status & Details</h4>
                          <div className="admin-status-control">
                            <label>Delivery Status</label>
                            <select
                              value={order.deliveryStatus}
                              onChange={(e) => updateStatus(order.id, 'delivery', e.target.value)}
                            >
                              {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                          <div className="admin-status-control">
                            <label>Payment Status</label>
                            <select
                              value={order.paymentStatus}
                              onChange={(e) => updateStatus(order.id, 'payment', e.target.value)}
                            >
                              {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                          <div className="admin-status-control" style={{ marginTop: '12px' }}>
                            <label>Delivery Date</label>
                            <input
                              type="date"
                              value={order.deliveryDate || ''}
                              onChange={(e) => updateStatus(order.id, 'deliveryDate', e.target.value)}
                              style={{
                                width: '100%',
                                padding: '8px 12px',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                fontSize: '0.9rem',
                                color: '#1f2937',
                                backgroundColor: '#ffffff',
                              }}
                            />
                          </div>
                          {order.deliveryStatus === 'Cancelled' && (
                            <div className="admin-status-control" style={{ marginTop: '12px' }}>
                              <label style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
                                <span>Cancellation Reason</span>
                                {!order.cancellationReason && (
                                  <span style={{ color: '#ef4444', fontSize: '0.75rem', fontWeight: '600', marginLeft: 'auto' }}>* Required</span>
                                )}
                              </label>
                              <textarea
                                value={order.cancellationReason || ''}
                                onChange={(e) => updateStatus(order.id, 'cancellationReason', e.target.value)}
                                placeholder="Reason for cancellation..."
                                rows="2"
                                style={{
                                  width: '100%',
                                  padding: '8px 12px',
                                  border: !order.cancellationReason ? '2px solid #ef4444' : '1px solid #d1d5db',
                                  borderRadius: '6px',
                                  fontSize: '0.9rem',
                                  color: '#1f2937',
                                  backgroundColor: '#ffffff',
                                  resize: 'none',
                                }}
                              />
                            </div>
                          )}
                        </div>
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
