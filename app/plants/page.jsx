'use client'; // <--- ADD THIS TO THE VERY TOP OF THE PAGE FILE

import ProductCard from '@/components/ProductCard';

// Dummy products using clean, high-quality public URLs from the internet
const products = [
  { 
    id: 1, 
    name: 'Spider Lily', 
    size: '10 inch Bag', 
    description: 'Beautiful flowering plant perfect for borders and ground cover', 
    price: 499, 
    image: '/assets/SpiderLily.jpeg' 
  },
  { 
    id: 2, 
    name: 'Wadelia Creepy', 
    size: '12 inch Bag', 
    description: 'Yellow flowering ground cover creeper', 
    price: 899, 
    image: '/assets/WadeliaCreepy.jpeg' 
  },
  { 
    id: 3, 
    name: 'Bird Of Paradise', 
    size: '14 inch Bag', 
    description: 'Striking tropical plant with exotic flowers', 
    price: 650, 
    image: '/assets/BirdOfParadise.jpeg' 
  },
  { 
    id: 4, 
    name: 'Supari Palm', 
    size: '14 inch Bag', 
    description: 'Tall, elegant palm for statement plantings', 
    price: 650, 
    image: '/assets/SupariPalm.jpeg' 
  },
  { 
    id: 5, 
    name: 'Areca Palm', 
    size: '14 inch Bag', 
    description: 'Popular palm for tropical landscaping', 
    price: 650, 
    image: '/assets/ArecaPalm.jpeg' 
  },
  { 
    id: 6, 
    name: 'Pendanus Variegated', 
    size: '14 inch Bag', 
    description: 'Attractive variegated foliage plant', 
    price: 650, 
    image: '/assets/PendanusVariegated.jpeg' 
  },
  { 
    id: 7, 
    name: 'Cristina Ficus', 
    size: '14 inch Bag', 
    description: 'Ornamental ficus variety ideal for landscaping', 
    price: 650, 
    image: '/assets/CristinaFicus.jpeg' 
  },
  { 
    id: 8, 
    name: 'Plumeria Alba', 
    size: '14 inch Bag', 
    description: 'Fragrant flowering tree with stunning white blooms', 
    price: 650, 
    image: '/assets/PlumeriaAlba.jpeg' 
  }
];

export default function StorePage() {
  const handleAddToCart = (product) => {
    // A temporary interactive check to ensure it works!
    alert(`Added ${product.name} (${product.size}) to cart successfully!`);
  };

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#1b4332' }}> Our Plant Store</h1>
      <div className="product-grid">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} onAddToCart={handleAddToCart} />
        ))}
      </div>
    </div>
  );
}