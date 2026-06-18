// components/AddToCartButton.jsx
'use client';

import { useState } from 'react';

export default function AddToCartButton({ product, onAddToCart }) {
  // States: 'idle', 'loading', 'success'
  const [status, setStatus] = useState('idle');

  const handleClick = async () => {
    if (status !== 'idle') return;

    setStatus('loading');

    // Simulate a brief server/state update delay (800ms) for premium feel
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Call your actual parent cart handler
    onAddToCart(product);

    setStatus('success');

    // Reset back to idle after 2 seconds
    setTimeout(() => {
      setStatus('idle');
    }, 2000);
  };

  return (
    <button 
      className={`btn-add-premium ${status}`} 
      onClick={handleClick}
      disabled={status === 'loading'}
    >
      <span className="btn-content">
        {status === 'idle' && (
          <>
            <i className="fas fa-cart-plus icon-gate"></i>
            <span>Add to Cart</span>
          </>
        )}

        {status === 'loading' && (
          <>
            <i className="fas fa-spinner fa-spin icon-gate"></i>
            <span>Adding...</span>
          </>
        )}

        {status === 'success' && (
          <>
            <i className="fas fa-check icon-gate"></i>
            <span>Added!</span>
          </>
        )}
      </span>
    </button>
  );
}