// components/ProductCard.jsx
'use client';

import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product, onAddToCart, isFeatured }) {
  return (
    <div className="product-card">
      {isFeatured && <span className="pcard-badge">⭐ Best Seller</span>}
      <div className="image-container">
        <img src={product.image} alt={product.name} />
        <div className="product-card-overlay">
          <button className="product-card-quick-btn" onClick={() => onAddToCart(product)}>
            <i className="fas fa-shopping-cart" /> Quick Add
          </button>
        </div>
      </div>
      <h3>{product.name}</h3>
      <p className="size">Size: {product.size}</p>
      <p className="description">{product.description}</p>
      
      <div className="price-row">
        <span className="price">₹{product.price.toLocaleString()}</span>
        {/* Swapped standard button for the premium one */}
        <AddToCartButton product={product} onAddToCart={onAddToCart} />
      </div>
    </div>
  );
}