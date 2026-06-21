'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

// ─── TOAST / NOTIFICATION CONTEXT ────────────────────────────────────────────

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

// ─── AUTH CONTEXT ─────────────────────────────────────────────────────────────

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

// ─── CART CONTEXT ─────────────────────────────────────────────────────────────

const CartContext = createContext(null);

export function useCart() {
  return useContext(CartContext);
}

// ─── NOTIFICATION BELL CONTEXT ────────────────────────────────────────────────

const NotifContext = createContext(null);

export function useNotif() {
  return useContext(NotifContext);
}

// ─── COMBINED PROVIDERS ───────────────────────────────────────────────────────

export default function Providers({ children }) {
  // ── Toast state ──────────────────────────────────────────────────────────
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Auth state ───────────────────────────────────────────────────────────
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('rn_user');
      if (stored) setUser(JSON.parse(stored));
    } catch {}
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.ok) {
      setUser(data.user);
      localStorage.setItem('rn_user', JSON.stringify(data.user));
    }
    return data;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (data.ok) {
      setUser(data.user);
      localStorage.setItem('rn_user', JSON.stringify(data.user));
    }
    return data;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('rn_user');
    addToast('Signed out successfully.', 'info');
  }, [addToast]);

  // ── Cart state ───────────────────────────────────────────────────────────
  const [cartItems, setCartItems] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('rn_cart');
      if (stored) setCartItems(JSON.parse(stored));
    } catch {}
  }, []);

  const persistCart = (items) => {
    setCartItems(items);
    localStorage.setItem('rn_cart', JSON.stringify(items));
  };

  const addItem = useCallback((product) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      const updated = existing
        ? prev.map((i) => i.id === product.id ? { ...i, qty: i.qty + 1 } : i)
        : [...prev, { ...product, qty: 1 }];
      localStorage.setItem('rn_cart', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeItem = useCallback((id) => {
    setCartItems((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      localStorage.setItem('rn_cart', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateQty = useCallback((id, delta) => {
    setCartItems((prev) => {
      const updated = prev
        .map((i) => i.id === id ? { ...i, qty: i.qty + delta } : i)
        .filter((i) => i.qty > 0);
      localStorage.setItem('rn_cart', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    localStorage.removeItem('rn_cart');
  }, []);

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  // ── Notification bell state ──────────────────────────────────────────────
  const [notifs, setNotifs] = useState([
    { id: 1, type: 'info', message: 'Welcome to R.N. Agritech Services! 🌿', read: false, time: 'Just now' },
    { id: 2, type: 'info', message: 'Check out our latest plant arrivals in the Store.', read: false, time: '2 min ago' },
  ]);

  // Sync notifications with user orders dynamically
  useEffect(() => {
    if (!user || !user.email) {
      setNotifs([
        { id: 'general-1', type: 'info', message: 'Welcome to R.N. Agritech Services! 🌿', read: false, time: 'Just now' },
        { id: 'general-2', type: 'info', message: 'Check out our latest plant arrivals in the Store.', read: false, time: '2 min ago' },
      ]);
      return;
    }

    const fetchUserNotifications = async () => {
      try {
        const res = await fetch(`/api/orders?email=${encodeURIComponent(user.email)}`);
        const data = await res.json();
        if (data.ok && data.orders) {
          const generatedNotifs = [];

          // 1. Welcome Notification
          generatedNotifs.push({
            id: 'welcome',
            type: 'info',
            message: `Welcome to R.N. Agritech Services, ${user.name}! 🌿`,
            read: true,
            time: 'Account Active',
          });

          // 2. Dynamic status notifications from orders
          data.orders.forEach((order) => {
            const shortId = String(order.id).slice(-6);
            const dateStr = new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short'
            });

            // Order Placed confirmation
            generatedNotifs.push({
              id: `${order.id}-placed`,
              type: 'success',
              message: `🌱 Order #${shortId} placed successfully for ₹${order.grandTotal.toLocaleString()} on ${dateStr}.`,
              read: true,
              time: 'Order Confirmed',
            });

            // Delivery Status tracking
            if (order.deliveryStatus === 'Shipped') {
              generatedNotifs.push({
                id: `${order.id}-shipped`,
                type: 'info',
                message: `🚚 Order #${shortId} has been shipped! ${order.deliveryDate ? `Scheduled delivery date: ${new Date(order.deliveryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}`,
                read: false,
                time: 'Shipped',
              });
            } else if (order.deliveryStatus === 'Delivered') {
              generatedNotifs.push({
                id: `${order.id}-delivered`,
                type: 'success',
                message: `🎉 Order #${shortId} has been delivered successfully! Thank you for choosing us.`,
                read: false,
                time: 'Delivered',
              });
            } else if (order.deliveryStatus === 'Cancelled') {
              generatedNotifs.push({
                id: `${order.id}-cancelled`,
                type: 'error',
                message: `❌ Order #${shortId} has been cancelled. ${order.cancellationReason ? `Reason: ${order.cancellationReason}` : ''}`,
                read: false,
                time: 'Cancelled',
              });
            }

            // Payment Status tracking
            if (order.paymentStatus === 'Verified') {
              generatedNotifs.push({
                id: `${order.id}-pay-verified`,
                type: 'success',
                message: `💳 Payment for Order #${shortId} has been verified successfully.`,
                read: false,
                time: 'Payment Verified',
              });
            } else if (order.paymentStatus === 'Failed') {
              generatedNotifs.push({
                id: `${order.id}-pay-failed`,
                type: 'warning',
                message: `⚠️ Payment verification failed for Order #${shortId}. Please contact support.`,
                read: false,
                time: 'Payment Failed',
              });
            }
          });

          // Check dismissed and read states in localStorage
          const dismissedIds = JSON.parse(localStorage.getItem(`dismissed_notifs_${user.email}`) || '[]');
          const readIds = JSON.parse(localStorage.getItem(`read_notifs_${user.email}`) || '[]');

          const finalNotifs = generatedNotifs
            .filter((n) => !dismissedIds.includes(String(n.id)))
            .map((n) => ({
              ...n,
              read: n.read || readIds.includes(String(n.id)),
            }));

          // Sort by newest first
          setNotifs(finalNotifs.reverse());
        }
      } catch (err) {
        console.error('Failed to sync order notifications:', err);
      }
    };

    fetchUserNotifications();
    const interval = setInterval(fetchUserNotifications, 10000);
    return () => clearInterval(interval);
  }, [user]);

  const addNotif = useCallback((message) => {
    const id = Date.now();
    setNotifs((prev) => [{ id, type: 'info', message, read: false, time: 'Just now' }, ...prev]);
  }, []);

  const markAllRead = useCallback(() => {
    if (user && user.email) {
      const currentRead = JSON.parse(localStorage.getItem(`read_notifs_${user.email}`) || '[]');
      const newRead = [...new Set([...currentRead, ...notifs.map((n) => String(n.id))])];
      localStorage.setItem(`read_notifs_${user.email}`, JSON.stringify(newRead));
    }
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [user, notifs]);

  const dismissNotif = useCallback((id) => {
    if (user && user.email) {
      const currentDismissed = JSON.parse(localStorage.getItem(`dismissed_notifs_${user.email}`) || '[]');
      currentDismissed.push(String(id));
      localStorage.setItem(`dismissed_notifs_${user.email}`, JSON.stringify(currentDismissed));
    }
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  }, [user]);

  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      <AuthContext.Provider value={{ user, login, register, logout }}>
        <CartContext.Provider value={{ cartItems, addItem, removeItem, updateQty, clearCart, cartCount, cartTotal, cartOpen, setCartOpen }}>
          <NotifContext.Provider value={{ notifs, addNotif, markAllRead, dismissNotif, unreadCount }}>
            {children}
          </NotifContext.Provider>
        </CartContext.Provider>
      </AuthContext.Provider>
    </ToastContext.Provider>
  );
}
