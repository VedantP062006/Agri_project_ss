// components/ProductCard.jsx
'use client';

import AddToCartButton from './AddToCartButton';

export default function ProductCard({ product, onAddToCart }) {
  return (
    <div className="product-card">
      <div className="image-container">
        <img src={product.image} alt={product.name} />
      </div>
      <h3>{product.name}</h3>
      <p className="size">Size: {product.size}</p>
      <p className="description">{product.description}</p>
      
      <div className="price-row">
        <span className="price">Ur{product.price}</span>
        {/* Swapped standard button for the premium one */}
        <AddToCartButton product={product} onAddToCart={onAddToCart} />
      </div>
    </div>
  );
}