/**
 * lib/adminDb.js
 * ──────────────────────────────────────────────────────────────
 * File-based persistent store for admin data: products, orders, enquiries.
 * Data is saved to JSON files in the `data/` directory.
 * ──────────────────────────────────────────────────────────────
 */

import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');

// ─── Generic file helpers ────────────────────────────────────────────────────

async function ensureFile(filePath, defaultData = []) {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(filePath);
    } catch {
      await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2), 'utf8');
    }
  } catch (err) {
    console.error('[adminDb] ensureFile error:', err);
  }
}

async function readJSON(filePath, defaultData = []) {
  await ensureFile(filePath, defaultData);
  const raw = await fs.readFile(filePath, 'utf8');
  return JSON.parse(raw);
}

async function writeJSON(filePath, data) {
  await ensureFile(filePath);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// ─── PRODUCTS ────────────────────────────────────────────────────────────────

const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');

// Default seed products (matching the existing plants store)
const SEED_PRODUCTS = [
  { id: 1, name: 'Spider Lily', category: 'Plants', subcategory: 'Flowering', size: '10 inch Bag', description: 'Beautiful flowering plant perfect for borders and ground cover.', price: 499, image: '/assets/SpiderLily.jpeg', stock: 50, createdAt: new Date().toISOString() },
  { id: 2, name: 'Wadelia Creepy', category: 'Plants', subcategory: 'Flowering', size: '12 inch Bag', description: 'Vibrant yellow flowering ground-cover creeper.', price: 899, image: '/assets/WadeliaCreepy.jpeg', stock: 30, createdAt: new Date().toISOString() },
  { id: 3, name: 'Bird Of Paradise', category: 'Plants', subcategory: 'Flowering', size: '14 inch Bag', description: 'Striking tropical plant with exotic, vivid blooms.', price: 1299, image: '/assets/BirdOfParadise.jpeg', stock: 20, createdAt: new Date().toISOString() },
  { id: 4, name: 'Supari Palm', category: 'Plants', subcategory: 'Palms', size: '14 inch Bag', description: 'Tall, elegant palm — perfect for statement plantings.', price: 650, image: '/assets/SupariPalm.jpeg', stock: 40, createdAt: new Date().toISOString() },
  { id: 5, name: 'Areca Palm', category: 'Plants', subcategory: 'Palms', size: '14 inch Bag', description: 'The most popular palm for lush tropical landscaping.', price: 750, image: '/assets/ArecaPalm.jpeg', stock: 60, createdAt: new Date().toISOString() },
  { id: 6, name: 'Pendanus Variegated', category: 'Plants', subcategory: 'Foliage', size: '14 inch Bag', description: 'Attractive variegated foliage with striking colour patterns.', price: 650, image: '/assets/PendanusVariegated.jpeg', stock: 35, createdAt: new Date().toISOString() },
  { id: 7, name: 'Cristina Ficus', category: 'Plants', subcategory: 'Foliage', size: '14 inch Bag', description: 'Ornamental ficus variety ideal for landscape design.', price: 650, image: '/assets/CristinaFicus.jpeg', stock: 45, createdAt: new Date().toISOString() },
  { id: 8, name: 'Plumeria Alba', category: 'Plants', subcategory: 'Flowering', size: '14 inch Bag', description: 'Fragrant flowering tree with stunning pure-white blooms.', price: 850, image: '/assets/PlumeriaAlba.jpeg', stock: 25, createdAt: new Date().toISOString() },
  // Fertilizers
  { id: 9, name: 'Premium Neem Cake Powder', category: 'Fertilizers', subcategory: 'Organic', size: '1 Kg Bag', description: '100% organic neem cake powder. Enriches soil structure and naturally protects roots from soil-borne pests and nematodes.', price: 249, image: '/assets/NeemCake.jpeg', stock: 100, createdAt: new Date().toISOString() },
  { id: 10, name: 'Balanced NPK 19:19:19', category: 'Fertilizers', subcategory: 'Chemical', size: '500g Pack', description: 'High-quality fast-acting soluble fertilizer. Promotes healthy root growth, lush green foliage, and vibrant blooms.', price: 180, image: '/assets/NPKFertilizer.jpeg', stock: 80, createdAt: new Date().toISOString() },
  { id: 11, name: 'Organic Seaweed Extract Liquid', category: 'Fertilizers', subcategory: 'Liquid', size: '250 ml Bottle', description: 'Natural liquid biostimulant rich in trace elements. Boosts immunity, stimulates flowering, and enhances nutrient absorption.', price: 299, image: '/assets/SeaweedExtract.jpeg', stock: 65, createdAt: new Date().toISOString() },
  // Lawn
  { id: 12, name: 'Premium Bermuda Grass Seeds', category: 'Lawn', subcategory: 'Grass Seeds', size: '1 Kg Pack', description: 'Top-grade drought-resistant Bermuda grass seeds. Establishes a lush, dense, traffic-tolerant green lawn quickly.', price: 599, image: '/assets/BermudaGrass.jpeg', stock: 40, createdAt: new Date().toISOString() },
  { id: 13, name: 'Ergonomic Garden Soil Rake', category: 'Lawn', subcategory: 'Lawn Tools', size: 'Standard Size', description: 'Heavy-duty steel garden rake with light rust-resistant shaft and comfortable rubber grip. Essential for lawn leveling and cleanup.', price: 499, image: '/assets/GardenRake.jpeg', stock: 20, createdAt: new Date().toISOString() },
  { id: 14, name: 'Zero-Weed Selective Lawn Herbicide', category: 'Lawn', subcategory: 'Lawn Care', size: '500 ml Bottle', description: 'Targeted selective spray. Eliminates common broadleaf lawn weeds effectively without affecting the grass turf.', price: 349, image: '/assets/LawnHerbicide.jpeg', stock: 35, createdAt: new Date().toISOString() },
];

export async function getProducts(category = null) {
  const products = await readJSON(PRODUCTS_FILE, SEED_PRODUCTS);
  if (category) {
    return products.filter((p) => p.category === category);
  }
  return products;
}

export async function getProductById(id) {
  const products = await readJSON(PRODUCTS_FILE, SEED_PRODUCTS);
  return products.find((p) => p.id === id) || null;
}

export async function addProduct(product) {
  const products = await readJSON(PRODUCTS_FILE, SEED_PRODUCTS);
  const newProduct = {
    id: Date.now(),
    ...product,
    createdAt: new Date().toISOString(),
  };
  products.push(newProduct);
  await writeJSON(PRODUCTS_FILE, products);
  return newProduct;
}

export async function updateProduct(id, updates) {
  const products = await readJSON(PRODUCTS_FILE, SEED_PRODUCTS);
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;
  products[index] = { ...products[index], ...updates, id }; // preserve id
  await writeJSON(PRODUCTS_FILE, products);
  return products[index];
}

export async function deleteProduct(id) {
  const products = await readJSON(PRODUCTS_FILE, SEED_PRODUCTS);
  const filtered = products.filter((p) => p.id !== id);
  if (filtered.length === products.length) return false;
  await writeJSON(PRODUCTS_FILE, filtered);
  return true;
}

// ─── ORDERS ──────────────────────────────────────────────────────────────────

const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');

export async function getOrders() {
  return readJSON(ORDERS_FILE, []);
}

export async function addOrder(order) {
  const orders = await readJSON(ORDERS_FILE, []);
  const newOrder = {
    id: Date.now(),
    ...order,
    deliveryStatus: 'Processing',
    paymentStatus: order.paymentMethod === 'cod' ? 'Pending' : 'Verifying',
    createdAt: new Date().toISOString(),
  };
  orders.unshift(newOrder); // newest first
  await writeJSON(ORDERS_FILE, orders);
  return newOrder;
}

export async function updateOrderStatus(id, updates) {
  const orders = await readJSON(ORDERS_FILE, []);
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;
  if (updates.deliveryStatus !== undefined) orders[index].deliveryStatus = updates.deliveryStatus;
  if (updates.paymentStatus !== undefined) orders[index].paymentStatus = updates.paymentStatus;
  if (updates.deliveryDate !== undefined) orders[index].deliveryDate = updates.deliveryDate;
  if (updates.cancellationReason !== undefined) orders[index].cancellationReason = updates.cancellationReason;
  await writeJSON(ORDERS_FILE, orders);
  return orders[index];
}

// ─── ENQUIRIES ───────────────────────────────────────────────────────────────

const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');

export async function getEnquiries() {
  return readJSON(ENQUIRIES_FILE, []);
}

export async function addEnquiry(enquiry) {
  const enquiries = await readJSON(ENQUIRIES_FILE, []);
  const newEnquiry = {
    id: Date.now(),
    ...enquiry,
    receivedAt: new Date().toISOString(),
  };
  enquiries.unshift(newEnquiry); // newest first
  await writeJSON(ENQUIRIES_FILE, enquiries);
  return newEnquiry;
}
