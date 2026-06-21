'use client';

import { useEffect, useState } from 'react';
import { useToast } from '@/lib/providers';

function ToastIcon({ type }) {
  if (type === 'success') return <span>✅</span>;
  if (type === 'error')   return <span>❌</span>;
  return <span>ℹ️</span>;
}

function ToastItem({ toast, onRemove }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger slide-in
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(() => onRemove(toast.id), 300);
  };

  return (
    <div
      className={`toast-item toast-${toast.type} ${visible ? 'toast-show' : ''}`}
      role="alert"
    >
      <span className="toast-icon"><ToastIcon type={toast.type} /></span>
      <span className="toast-message">{toast.message}</span>
      <button className="toast-close" onClick={handleClose} aria-label="Dismiss">×</button>
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={removeToast} />
      ))}
    </div>
  );
}
