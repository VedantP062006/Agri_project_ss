'use client';

import { useState, useEffect } from 'react';
import { useCart, useToast, useAuth, useNotif } from '@/lib/providers';
import Link from 'next/link';

export default function CartSidebar() {
  const { cartItems, removeItem, updateQty, clearCart, cartCount, cartTotal, cartOpen, setCartOpen } = useCart();
  const { addToast } = useToast();
  const { user } = useAuth();
  const { addNotif } = useNotif();

  const [isCheckoutMode, setIsCheckoutMode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: '',
    paymentMethod: 'cod',
    upiTxnId: '',
  });

  // Pre-fill name if user is logged in
  useEffect(() => {
    if (user && user.name) {
      setFormData((prev) => ({ ...prev, name: user.name }));
    }
  }, [user]);

  // Reset checkout mode when sidebar closes
  useEffect(() => {
    if (!cartOpen) {
      setIsCheckoutMode(false);
    }
  }, [cartOpen]);

  const subtotal = cartTotal;
  const shipping = subtotal > 0 && subtotal < 1500 ? 99 : 0;
  const grandTotal = subtotal + shipping;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      addToast('Your cart is empty. Add some plants first!', 'info');
      return;
    }
    setIsCheckoutMode(true);
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    // Validations
    if (!formData.name.trim()) {
      addToast('Please enter your full name.', 'warning');
      return;
    }
    if (!formData.phone.trim() || !/^[0-9]{10}$/.test(formData.phone.trim())) {
      addToast('Please enter a valid 10-digit phone number.', 'warning');
      return;
    }
    if (!formData.address.trim()) {
      addToast('Please enter a delivery address.', 'warning');
      return;
    }
    if (formData.paymentMethod === 'upi' && !formData.upiTxnId.trim()) {
      addToast('Please enter the UPI Transaction ID / UTR.', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: user?.email || '',
          phone: formData.phone,
          address: formData.address,
          notes: formData.notes,
          paymentMethod: formData.paymentMethod,
          upiTxnId: formData.upiTxnId,
          items: cartItems.map((item) => ({
            id: item.id,
            name: item.name,
            qty: item.qty,
            price: item.price,
            size: item.size,
            image: item.image,
          })),
          subtotal,
          shipping,
          grandTotal,
        }),
      });

      const data = await res.json();
      if (data.ok) {
        // Success Actions
        const itemsSummary = cartItems.map((i) => `${i.name} (x${i.qty})`).join(', ');
        addToast(`🌱 Order placed successfully for ₹${grandTotal.toLocaleString()}!`, 'success');
        
        // Add real notification to history
        addNotif(
          `🌱 Order Confirmed: Your order of ${itemsSummary} totaling ₹${grandTotal.toLocaleString()} is placed. Delivery Method: ${formData.paymentMethod.toUpperCase()}. We will contact you at ${formData.phone} shortly.`
        );

        // Clear and Reset
        clearCart();
        setFormData({
          name: user?.name || '',
          phone: '',
          address: '',
          notes: '',
          paymentMethod: 'cod',
          upiTxnId: '',
        });
        setIsCheckoutMode(false);
        setCartOpen(false);
      } else {
        addToast(data.error || 'Failed to place order. Please try again.', 'danger');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error. Please try again.', 'danger');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      {cartOpen && (
        <div className="cart-overlay" onClick={() => setCartOpen(false)} aria-hidden="true" />
      )}

      <aside className={`cart-sidebar ${cartOpen ? 'cart-open' : ''}`} id="cartSidebar" aria-label="Shopping cart">

        {/* ── Header ── */}
        <div className="cs-header">
          {isCheckoutMode ? (
            <div className="cs-header-left">
              <button className="cs-back-btn" onClick={() => setIsCheckoutMode(false)} aria-label="Back to Cart">
                <i className="fas fa-arrow-left" />
              </button>
              <h3>Delivery Details</h3>
            </div>
          ) : (
            <div className="cs-header-left">
              <i className="fas fa-shopping-bag" />
              <h3>My Cart</h3>
              {cartCount > 0 && <span className="cs-count-badge">{cartCount}</span>}
            </div>
          )}
          <button className="cs-close-btn" onClick={() => setCartOpen(false)} aria-label="Close cart">
            <i className="fas fa-times" />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="cs-body">
          {!isCheckoutMode ? (
            /* ───── CART VIEW ───── */
            cartItems.length === 0 ? (
              <div className="cs-empty">
                <div className="cs-empty-icon">
                  <i className="fas fa-shopping-cart" />
                </div>
                <h4>Your cart is empty</h4>
                <p>Browse our store and add some beautiful plants!</p>
                <Link href="/plants" className="cs-browse-btn" onClick={() => setCartOpen(false)}>
                  <i className="fas fa-store" /> Browse Store
                </Link>
              </div>
            ) : (
              <ul className="cs-item-list">
                {cartItems.map((item) => (
                  <li key={item.id} className="cs-item">
                    <div className="cs-item-img">
                      <img src={item.image} alt={item.name} />
                    </div>

                    <div className="cs-item-info">
                      <p className="cs-item-name">{item.name}</p>
                      <p className="cs-item-size">{item.size}</p>

                      <div className="cs-item-row">
                        {/* Qty controls */}
                        <div className="cs-qty">
                          <button
                            className="cs-qty-btn"
                            onClick={() => updateQty(item.id, -1)}
                            aria-label="Decrease quantity"
                          >−</button>
                          <span className="cs-qty-val">{item.qty}</span>
                          <button
                            className="cs-qty-btn"
                            onClick={() => updateQty(item.id, +1)}
                            aria-label="Increase quantity"
                          >+</button>
                        </div>

                        <span className="cs-item-price">₹{(item.price * item.qty).toLocaleString()}</span>
                      </div>
                    </div>

                    <button className="cs-remove-btn" onClick={() => removeItem(item.id)} aria-label={`Remove ${item.name}`}>
                      <i className="fas fa-trash-alt" />
                    </button>
                  </li>
                ))}
              </ul>
            )
          ) : (
            /* ───── CHECKOUT FORM VIEW ───── */
            <form onSubmit={handleConfirmOrder} className="checkout-form">
              <div className="checkout-group">
                <label htmlFor="checkout-name">Full Name *</label>
                <input
                  type="text"
                  id="checkout-name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Your Name"
                  required
                />
              </div>

              <div className="checkout-group">
                <label htmlFor="checkout-phone">Phone Number *</label>
                <input
                  type="tel"
                  id="checkout-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="10-digit mobile number"
                  required
                />
              </div>

              <div className="checkout-group">
                <label htmlFor="checkout-address">Delivery Address *</label>
                <textarea
                  id="checkout-address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Street Address, Appartment, Area, Pune..."
                  rows="3"
                  required
                />
              </div>

              <div className="checkout-group">
                <label htmlFor="checkout-notes">Special Delivery Instructions (Optional)</label>
                <textarea
                  id="checkout-notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="E.g., Leave at gate, call before delivery"
                  rows="2"
                />
              </div>

              <div className="checkout-group">
                <label>Payment Method *</label>
                <div className="payment-options">
                  <label className={`payment-option-card ${formData.paymentMethod === 'cod' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={handleInputChange}
                    />
                    <i className="fas fa-money-bill-wave" />
                    <div className="poc-text">
                      <p className="poc-title">Cash on Delivery</p>
                      <p className="poc-desc">Pay with cash at your doorstep</p>
                    </div>
                  </label>

                  <label className={`payment-option-card ${formData.paymentMethod === 'upi' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={formData.paymentMethod === 'upi'}
                      onChange={handleInputChange}
                    />
                    <i className="fas fa-mobile-alt" />
                    <div className="poc-text">
                      <p className="poc-title">UPI Payment</p>
                      <p className="poc-desc">Pay instantly using any UPI App</p>
                    </div>
                  </label>
                </div>
              </div>

              {formData.paymentMethod === 'upi' && (
                <div className="upi-instructions-box">
                  <p className="upi-inst-title"><i className="fas fa-info-circle" /> UPI Instructions</p>
                  <p>Please pay <strong>₹{grandTotal.toLocaleString()}</strong> to our UPI ID:</p>
                  <p className="upi-id-badge">rnagritech@okaxis <i className="far fa-copy" onClick={() => {
                    navigator.clipboard.writeText('rnagritech@okaxis');
                    addToast('UPI ID copied to clipboard!', 'info');
                  }} /></p>
                  
                  <div className="checkout-group" style={{ marginTop: '12px' }}>
                    <label htmlFor="checkout-upi-txn">Transaction ID / UTR *</label>
                    <input
                      type="text"
                      id="checkout-upi-txn"
                      name="upiTxnId"
                      value={formData.upiTxnId}
                      onChange={handleInputChange}
                      placeholder="Enter 12-digit transaction ID"
                      required={formData.paymentMethod === 'upi'}
                    />
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* ── Footer / Summary ── */}
        {cartItems.length > 0 && (
          <div className="cs-footer">
            <div className="cs-summary">
              <div className="cs-summary-row">
                <span>Subtotal ({cartCount} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="cs-summary-row">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'cs-free' : ''}>
                  {shipping === 0 ? 'FREE 🎉' : `₹${shipping}`}
                </span>
              </div>
              {shipping > 0 && !isCheckoutMode && (
                <p className="cs-free-hint">Add ₹{(1500 - subtotal).toLocaleString()} more for free shipping</p>
              )}
              <div className="cs-summary-total">
                <span>Total</span>
                <span>₹{grandTotal.toLocaleString()}</span>
              </div>
            </div>

            {isCheckoutMode ? (
              <button className="cs-checkout-btn" onClick={handleConfirmOrder} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }} />
                    Placing Order...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check-circle" />
                    Confirm Order · ₹{grandTotal.toLocaleString()}
                  </>
                )}
              </button>
            ) : (
              <button className="cs-checkout-btn" onClick={handleProceedToCheckout}>
                <i className="fas fa-arrow-right" />
                Proceed to Checkout
              </button>
            )}

            {!isCheckoutMode && (
              <button className="cs-clear-btn" onClick={clearCart}>
                Clear cart
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
}