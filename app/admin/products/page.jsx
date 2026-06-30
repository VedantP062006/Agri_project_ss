'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const CATEGORIES = ['Plants', 'Fertilizers', 'Lawn'];
const SUBCATEGORIES = {
  Plants: ['Flowering', 'Palms', 'Foliage', 'Indoor', 'Outdoor'],
  Fertilizers: ['Organic', 'Chemical', 'Bio-fertilizer', 'Liquid'],
  Lawn: ['Grass Seeds', 'Lawn Tools', 'Lawn Care', 'Turf'],
};

export default function AdminProductsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState('Plants');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: '', category: 'Plants', subcategory: '', price: '', description: '', image: '', size: '', stock: '',
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadTab, setUploadTab] = useState('upload'); // 'upload' or 'url'

  useEffect(() => {
    if (!localStorage.getItem('admin_token')) {
      router.push('/admin');
      return;
    }
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      setProducts(data.products || []);
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter((p) => p.category === activeTab);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', category: activeTab, subcategory: '', price: '', description: '', image: '', size: '', stock: '' });
    setUploadTab('upload');
    setUploadError('');
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      subcategory: product.subcategory || '',
      price: product.price,
      description: product.description,
      image: product.image,
      size: product.size,
      stock: product.stock,
    });
    setUploadTab(product.image ? 'upload' : 'url');
    setUploadError('');
    setShowModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError('');

    try {
      const data = new FormData();
      data.append('file', file);

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: data,
      });

      const result = await res.json();
      if (result.ok) {
        setFormData((prev) => ({ ...prev, image: result.imageUrl }));
      } else {
        setUploadError(result.error || 'Failed to upload image.');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setUploadError('Network error uploading image.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, image: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (data.ok) {
          setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? data.product : p)));
        }
      } else {
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (data.ok) {
          setProducts((prev) => [...prev, data.product]);
        }
      }
      setShowModal(false);
    } catch (err) {
      console.error('Save product error:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch (err) {
      console.error('Delete product error:', err);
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
            <h1>Product Management</h1>
          </div>
          <div className="admin-topbar-right">
            <button className="admin-add-btn" onClick={openAddModal}>
              <i className="fas fa-plus"></i> Add Product
            </button>
          </div>
        </header>

        <div className="admin-content">
          {/* Category tabs */}
          <div className="admin-tabs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                className={`admin-tab ${activeTab === cat ? 'active' : ''}`}
                onClick={() => setActiveTab(cat)}
              >
                <i className={`fas ${cat === 'Plants' ? 'fa-seedling' : cat === 'Fertilizers' ? 'fa-flask' : 'fa-fan'}`}></i>
                {cat}
                <span className="admin-tab-count">{products.filter((p) => p.category === cat).length}</span>
              </button>
            ))}
          </div>

          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner-lg"></div>
              <p>Loading products...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="admin-empty-state">
              <i className="fas fa-box-open"></i>
              <h3>No {activeTab} Added Yet</h3>
              <p>Click "Add Product" to add your first {activeTab.toLowerCase()} product.</p>
              <button className="admin-add-btn" onClick={openAddModal}>
                <i className="fas fa-plus"></i> Add {activeTab}
              </button>
            </div>
          ) : (
            <div className="admin-products-grid">
              {filteredProducts.map((product) => (
                <div key={product.id} className="admin-product-card">
                  <div className="admin-product-img">
                    {product.image ? (
                      <img src={product.image} alt={product.name} />
                    ) : (
                      <div className="admin-product-placeholder">
                        <i className="fas fa-image"></i>
                      </div>
                    )}
                    <span className="admin-product-category-tag">{product.subcategory || product.category}</span>
                  </div>
                  <div className="admin-product-body">
                    <h3>{product.name}</h3>
                    <p className="admin-product-desc">{product.description}</p>
                    <div className="admin-product-meta">
                      <span className="admin-product-price">₹{Number(product.price).toLocaleString()}</span>
                      <span className="admin-product-stock">
                        <i className="fas fa-boxes"></i> {product.stock} in stock
                      </span>
                    </div>
                    {product.size && <span className="admin-product-size"><i className="fas fa-ruler"></i> {product.size}</span>}
                  </div>
                  <div className="admin-product-actions">
                    <button className="admin-action-btn admin-edit-btn" onClick={() => openEditModal(product)}>
                      <i className="fas fa-edit"></i> Edit
                    </button>
                    <button className="admin-action-btn admin-delete-btn" onClick={() => handleDelete(product.id)}>
                      <i className="fas fa-trash"></i> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="admin-modal-form">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Product Name *</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} required placeholder="Enter product name" />
                </div>
                <div className="admin-form-group">
                  <label>Category *</label>
                  <select name="category" value={formData.category} onChange={handleInputChange} required>
                    {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Subcategory</label>
                  <select name="subcategory" value={formData.subcategory} onChange={handleInputChange}>
                    <option value="">Select subcategory</option>
                    {(SUBCATEGORIES[formData.category] || []).map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
                <div className="admin-form-group">
                  <label>Price (₹) *</label>
                  <input type="number" name="price" value={formData.price} onChange={handleInputChange} required placeholder="499" min="0" />
                </div>
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Size</label>
                  <input type="text" name="size" value={formData.size} onChange={handleInputChange} placeholder="e.g. 14 inch Bag, 1 Kg" />
                </div>
                <div className="admin-form-group">
                  <label>Stock</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} placeholder="50" min="0" />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Product Image</label>
                
                <div className="admin-image-upload-wrapper">
                  <div className="admin-upload-tabs">
                    <button
                      type="button"
                      className={`admin-upload-tab-btn ${uploadTab === 'upload' ? 'active' : ''}`}
                      onClick={() => setUploadTab('upload')}
                    >
                      <i className="fas fa-upload"></i> Upload Photo
                    </button>
                    <button
                      type="button"
                      className={`admin-upload-tab-btn ${uploadTab === 'url' ? 'active' : ''}`}
                      onClick={() => setUploadTab('url')}
                    >
                      <i className="fas fa-link"></i> Image URL
                    </button>
                  </div>

                  {uploadTab === 'upload' ? (
                    <>
                      {formData.image ? (
                        <div className="admin-image-preview-container">
                          <div className="admin-preview-thumbnail">
                            <img src={formData.image} alt="Preview" />
                          </div>
                          <div className="admin-preview-details">
                            <h4>Selected Image</h4>
                            <p>{formData.image}</p>
                          </div>
                          <button
                            type="button"
                            className="admin-remove-image-btn"
                            onClick={handleRemoveImage}
                          >
                            <i className="fas fa-trash"></i> Remove
                          </button>
                        </div>
                      ) : (
                        <label className="admin-file-dropzone">
                          {uploading ? (
                            <div className="admin-upload-loading">
                              <span className="admin-spinner"></span>
                              <p>Uploading image...</p>
                            </div>
                          ) : (
                            <>
                              <i className="fas fa-cloud-upload-alt upload-icon"></i>
                              <p>Browse system documents to choose a photo</p>
                              <span className="subtext">Supports PNG, JPG, JPEG, WEBP</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                style={{ display: 'none' }}
                              />
                            </>
                          )}
                        </label>
                      )}
                      {uploadError && (
                        <span className="admin-upload-error-text" style={{ color: '#f87171', fontSize: '0.75rem', marginTop: '4px' }}>
                          <i className="fas fa-exclamation-circle"></i> {uploadError}
                        </span>
                      )}
                    </>
                  ) : (
                    <div className="admin-url-input-container">
                      <input
                        type="text"
                        name="image"
                        value={formData.image}
                        onChange={handleInputChange}
                        placeholder="/assets/plant-name.jpeg"
                      />
                      {formData.image && (
                        <div className="admin-image-preview-container">
                          <div className="admin-preview-thumbnail">
                            <img src={formData.image} alt="Preview" />
                          </div>
                          <div className="admin-preview-details">
                            <h4>Image Preview</h4>
                            <p>{formData.image}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="admin-form-group">
                <label>Description</label>
                <textarea name="description" value={formData.description} onChange={handleInputChange} rows="3" placeholder="Enter product description"></textarea>
              </div>

              <div className="admin-modal-actions">
                <button type="button" className="admin-btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn-save">
                  <i className={`fas ${editingProduct ? 'fa-save' : 'fa-plus'}`}></i>
                  {editingProduct ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
