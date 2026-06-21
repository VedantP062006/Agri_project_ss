'use client';

import { useState, useEffect } from 'react';
import { useCart, useToast } from '@/lib/providers';

// Fallback seed products in case API is loading or fails
const FALLBACK_PRODUCTS = [
  { id: 1, name: 'Spider Lily', category: 'Plants', subcategory: 'Flowering', size: '10 inch Bag', description: 'Beautiful flowering plant perfect for borders and ground cover.', price: 499, image: '/assets/SpiderLily.jpeg' },
  { id: 2, name: 'Wadelia Creepy', category: 'Plants', subcategory: 'Flowering', size: '12 inch Bag', description: 'Vibrant yellow flowering ground-cover creeper.', price: 899, image: '/assets/WadeliaCreepy.jpeg' },
  { id: 3, name: 'Bird Of Paradise', category: 'Plants', subcategory: 'Flowering', size: '14 inch Bag', description: 'Striking tropical plant with exotic, vivid blooms.', price: 1299, image: '/assets/BirdOfParadise.jpeg' },
  { id: 4, name: 'Supari Palm', category: 'Plants', subcategory: 'Palms', size: '14 inch Bag', description: 'Tall, elegant palm — perfect for statement plantings.', price: 650, image: '/assets/SupariPalm.jpeg' },
  { id: 5, name: 'Areca Palm', category: 'Plants', subcategory: 'Palms', size: '14 inch Bag', description: 'The most popular palm for lush tropical landscaping.', price: 750, image: '/assets/ArecaPalm.jpeg' },
];

const MAIN_CATEGORIES = ['Plants', 'Fertilizers', 'Lawn'];

const SUBCATEGORIES = {
  Plants: ['All', 'Flowering', 'Palms', 'Foliage', 'Indoor', 'Outdoor'],
  Fertilizers: ['All', 'Organic', 'Chemical', 'Bio-fertilizer', 'Liquid'],
  Lawn: ['All', 'Grass Seeds', 'Lawn Tools', 'Lawn Care', 'Turf'],
};

const MAIN_CATEGORY_ICONS = {
  Plants: 'fa-seedling',
  Fertilizers: 'fa-flask',
  Lawn: 'fa-fan',
};

const FEATURED_IDS = [1, 3, 5, 9, 12];

export default function StorePage() {
  const { addItem, setCartOpen } = useCart();
  const { addToast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mainCategory, setMainCategory] = useState('Plants');
  const [subCategory, setSubCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedIds, setAddedIds] = useState(new Set());

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (data.ok && data.products) {
        setProducts(data.products);
      } else {
        setProducts(FALLBACK_PRODUCTS);
      }
    } catch (err) {
      console.error('Failed to fetch store products:', err);
      setProducts(FALLBACK_PRODUCTS);
    } finally {
      setLoading(false);
    }
  };

  // Filter products based on active main category, subcategory and search query
  const filtered = products.filter((p) => {
    const matchesMain = p.category === mainCategory;
    const matchesSub = subCategory === 'All' || p.subcategory === subCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesMain && matchesSub && matchesSearch;
  });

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

  // Reset subcategory when main category changes
  const handleMainCategoryChange = (cat) => {
    setMainCategory(cat);
    setSubCategory('All');
  };

  const getHeroIconAndText = () => {
    switch (mainCategory) {
      case 'Fertilizers':
        return { icon: '🧪', title: 'Fertilizers & Nutrients', sub: 'High-quality organic and bio-fertilizers to keep your plants healthy and blooming.' };
      case 'Lawn':
        return { icon: '🏡', title: 'Lawn & Garden Care', sub: 'Premium grass seeds, tools, and turf care products for a perfect golf-course-style lawn.' };
      default:
        return { icon: '🌿', title: 'Our Plant Store', sub: 'Handpicked healthy plants for landscaping, gardens, and interiors — delivered to your door.' };
    }
  };

  const heroDetails = getHeroIconAndText();

  return (
    <div className="store-page">
      {/* Page header */}
      <div className="store-hero">
        <div className="container">
          <h1 className="store-hero-title">{heroDetails.icon} {heroDetails.title}</h1>
          <p className="store-hero-sub">{heroDetails.sub}</p>
        </div>
      </div>

      <div className="container store-body">
        {/* Search Bar */}
        <div className="store-search-container">
          <div className="store-search-wrapper">
            <i className="fas fa-search search-icon" />
            <input
              type="text"
              className="store-search-input"
              placeholder={`Search products in ${mainCategory.toLowerCase()}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button 
                className="search-clear-btn" 
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                <i className="fas fa-times" />
              </button>
            )}
          </div>
        </div>

        {/* Top-Level Main Categories */}
        <div className="store-main-categories" style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
          {MAIN_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleMainCategoryChange(cat)}
              className={`store-filter-btn main-cat-btn ${mainCategory === cat ? 'active' : ''}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                borderRadius: '50px',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease',
                border: '2px solid transparent',
                cursor: 'pointer',
                boxShadow: mainCategory === cat ? '0 4px 15px rgba(34, 197, 94, 0.2)' : 'none',
              }}
            >
              <i className={`fas ${MAIN_CATEGORY_ICONS[cat]}`} />
              {cat === 'Lawn' ? 'Lawn & Garden' : cat}
            </button>
          ))}
        </div>

        {/* Subcategory filter tabs */}
        <div className="store-filters" style={{ marginTop: '10px', marginBottom: '30px' }}>
          {(SUBCATEGORIES[mainCategory] || []).map((sub) => (
            <button
              key={sub}
              className={`store-filter-btn ${subCategory === sub ? 'active' : ''}`}
              onClick={() => setSubCategory(sub)}
            >
              {sub === 'All' ? `All ${mainCategory}` : sub}
            </button>
          ))}
        </div>

        {/* Results / Grid */}
        {loading ? (
          <div className="store-loading" style={{ textAlign: 'center', padding: '60px 0' }}>
            <div className="admin-spinner-lg" style={{ margin: '0 auto 16px auto', borderTopColor: '#22c55e' }}></div>
            <p style={{ color: '#4b5563', fontSize: '1.1rem' }}>Loading our collection...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="store-empty-state" style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#f9fafb', borderRadius: '12px', border: '1px dashed #e5e7eb' }}>
            <i className="fas fa-box-open" style={{ fontSize: '3rem', color: '#9ca3af', marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.3rem', color: '#374151', marginBottom: '8px' }}>No products found</h3>
            <p style={{ color: '#6b7280' }}>Try modifying your search or filters to find what you are looking for.</p>
          </div>
        ) : (
          <>
            <p className="store-results-count" style={{ marginBottom: '20px', color: '#6b7280' }}>
              Showing {filtered.length} product{filtered.length !== 1 ? 's' : ''} in {mainCategory}
            </p>

            <div className="store-grid">
              {filtered.map((product) => {
                const isFeatured = FEATURED_IDS.includes(product.id);
                const isAdded = addedIds.has(product.id);

                return (
                  <div key={product.id} className="pcard">
                    {isFeatured && <span className="pcard-badge">⭐ Featured</span>}

                    <div className="pcard-img-wrap">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="pcard-img" />
                      ) : (
                        <div className="pcard-placeholder" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6', color: '#9ca3af' }}>
                          <i className="fas fa-image" style={{ fontSize: '3rem' }} />
                        </div>
                      )}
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
                      {product.size && (
                        <p className="pcard-size">
                          <i className="fas fa-ruler" /> {product.size}
                        </p>
                      )}
                      <p className="pcard-desc">{product.description}</p>

                      <div className="pcard-footer">
                        <span className="pcard-price">₹{Number(product.price).toLocaleString()}</span>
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
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}