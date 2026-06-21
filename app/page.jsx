'use client';

import { useState, useEffect } from 'react';
import { useCart, useToast } from '@/lib/providers';
import Link from 'next/link';

const FALLBACK_PRODUCTS = [
  { id: 1, name: 'Spider Lily', category: 'Plants', subcategory: 'Flowering', size: '10 inch Bag', description: 'Beautiful flowering plant perfect for borders and ground cover.', price: 499, image: '/assets/SpiderLily.jpeg' },
  { id: 2, name: 'Wadelia Creepy', category: 'Plants', subcategory: 'Flowering', size: '12 inch Bag', description: 'Vibrant yellow flowering ground-cover creeper.', price: 899, image: '/assets/WadeliaCreepy.jpeg' },
  { id: 3, name: 'Bird Of Paradise', category: 'Plants', subcategory: 'Flowering', size: '14 inch Bag', description: 'Striking tropical plant with exotic, vivid blooms.', price: 1299, image: '/assets/BirdOfParadise.jpeg' },
  { id: 4, name: 'Supari Palm', category: 'Plants', subcategory: 'Palms', size: '14 inch Bag', description: 'Tall, elegant palm — perfect for statement plantings.', price: 650, image: '/assets/SupariPalm.jpeg' },
  { id: 5, name: 'Areca Palm', category: 'Plants', subcategory: 'Palms', size: '14 inch Bag', description: 'The most popular palm for lush tropical landscaping.', price: 750, image: '/assets/ArecaPalm.jpeg' },
  { id: 6, name: 'Pendanus Variegated', category: 'Plants', subcategory: 'Foliage', size: '14 inch Bag', description: 'Attractive variegated foliage with striking colour patterns.', price: 650, image: '/assets/PendanusVariegated.jpeg' },
  { id: 7, name: 'Cristina Ficus', category: 'Plants', subcategory: 'Foliage', size: '14 inch Bag', description: 'Ornamental ficus variety ideal for landscape design.', price: 650, image: '/assets/CristinaFicus.jpeg' },
  { id: 8, name: 'Plumeria Alba', category: 'Plants', subcategory: 'Flowering', size: '14 inch Bag', description: 'Fragrant flowering tree with stunning pure-white blooms.', price: 850, image: '/assets/PlumeriaAlba.jpeg' },
];

export default function Home() {
  const { addItem, setCartOpen } = useCart();
  const { addToast } = useToast();
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [addedIds, setAddedIds] = useState(new Set());
  const [visibleCount, setVisibleCount] = useState(3);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (data.ok && data.products && data.products.length > 0) {
        setProducts(data.products.slice(0, 10)); // Take first 10 products
      }
    } catch (err) {
      console.error('Failed to fetch featured products:', err);
    }
  };

  const maxIndex = Math.max(0, products.length - visibleCount);

  // Handle responsive visible slides
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1);
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2);
      } else {
        setVisibleCount(3);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Slide transition timer (3 seconds)
  useEffect(() => {
    if (isPaused || maxIndex <= 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        return prev >= maxIndex ? 0 : prev + 1;
      });
    }, 3000);
    return () => clearInterval(timer);
  }, [isPaused, visibleCount, maxIndex, products]);

  // Adjust index if products list or layout bounds change
  useEffect(() => {
    if (currentIndex > maxIndex) {
      setCurrentIndex(0);
    }
  }, [products, visibleCount, maxIndex, currentIndex]);

  const handleAdd = (product) => {
    if (addedIds.has(product.id)) return;
    addItem(product);
    addToast(`🌿 ${product.name} added to cart!`, 'success');
    setAddedIds((prev) => new Set([...prev, product.id]));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 2000);
  };

  const nextSlide = () => {
    if (maxIndex <= 0) return;
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const prevSlide = () => {
    if (maxIndex <= 0) return;
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  return (
    <>
      <section className="hero" id="home">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Transform Your Space with Nature</h1>
          <p className="hero-subtitle">Professional Landscape Gardening & Agricultural Consultancy Services in Pune</p>
        </div>
      </section>

      {/* ─── PLANT CAROUSEL SECTION ─── */}
      <section className="featured-plants-section">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-tag">Featured Collection</span>
            <h2 className="section-title">Bring Life to Your Living Spaces</h2>
            <p className="section-subtitle">Browse through our trending, top-selling healthy plants, delivered fresh from our nursery.</p>
          </div>

          <div 
            className="carousel-container"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Nav Arrows */}
            <button className="carousel-nav-btn prev" onClick={prevSlide} aria-label="Previous Slide">
              <i className="fas fa-chevron-left" />
            </button>
            <button className="carousel-nav-btn next" onClick={nextSlide} aria-label="Next Slide">
              <i className="fas fa-chevron-right" />
            </button>

            {/* Slider Track Viewport */}
            <div className="carousel-track-wrapper">
              <div 
                className="carousel-track"
                style={{ 
                  transform: `translateX(-${currentIndex * (100 / visibleCount)}%)`,
                  transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              >
                {products.map((product) => {
                  const isAdded = addedIds.has(product.id);
                  return (
                    <div 
                      key={product.id} 
                      className="carousel-slide"
                      style={{ flex: `0 0 ${100 / visibleCount}%` }}
                    >
                      <div className="pcard">
                        <span className="pcard-badge">⭐ Top Seller</span>
                        <div className="pcard-img-wrap">
                          <img src={product.image} alt={product.name} className="pcard-img" />
                          <div className="pcard-overlay">
                            <button
                              className="pcard-quick-btn"
                              onClick={() => { handleAdd(product); setCartOpen(true); }}
                            >
                              <i className="fas fa-shopping-cart" /> Quick Add
                            </button>
                          </div>
                        </div>

                        <div className="pcard-body">
                          <span className="pcard-category">{product.subcategory || product.category}</span>
                          <h3 className="pcard-name">{product.name}</h3>
                          <p className="pcard-size"><i className="fas fa-ruler" /> {product.size}</p>
                          <p className="pcard-desc">{product.description}</p>

                          <div className="pcard-footer">
                            <span className="pcard-price">₹{product.price.toLocaleString()}</span>
                            <button
                              className={`pcard-add-btn ${isAdded ? 'added' : ''}`}
                              onClick={() => handleAdd(product)}
                              disabled={isAdded}
                            >
                              {isAdded
                                ? <><i className="fas fa-check" /> Added!</>
                                : <><i className="fas fa-cart-plus" /> Add to Cart</>
                              }
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dot Indicators */}
            <div className="carousel-dots">
              {Array.from({ length: products.length - visibleCount + 1 }).map((_, idx) => (
                <button
                  key={idx}
                  className={`carousel-dot ${currentIndex === idx ? 'active' : ''}`}
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '40px' }}>
            <Link href="/plants" className="btn-shop-more">
              Explore Entire Store <i className="fas fa-arrow-right" style={{ marginLeft: '8px' }} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}