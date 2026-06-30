/**
 * lib/adminDb.js
 * ─────────────────────────────────────────────────────────────
 * MongoDB-backed store for products, orders, and enquiries.
 * Replaces the old fs/JSON file approach.
 * All exported function names and signatures are identical so
 * no API route files need to change.
 * ─────────────────────────────────────────────────────────────
 */

import mongoose from 'mongoose';
import { connectToDatabase } from './mongoose';

// ─── Schemas ─────────────────────────────────────────────────

const productSchema = new mongoose.Schema({
  id:          { type: Number, unique: true },   // legacy numeric id (Date.now())
  name:        { type: String, required: true },
  category:    { type: String, required: true },
  subcategory: { type: String, default: '' },
  size:        { type: String, default: '' },
  description: { type: String, default: '' },
  price:       { type: Number, required: true },
  image:       { type: String, default: '' },
  stock:       { type: Number, default: 0 },
  createdAt:   { type: String, default: () => new Date().toISOString() },
});

const orderSchema = new mongoose.Schema({
  id:                 { type: Number, unique: true },
  customerName:       String,
  email:              { type: String, default: '' },
  phone:              String,
  address:            String,
  notes:              { type: String, default: '' },
  paymentMethod:      String,
  upiTxnId:          { type: String, default: '' },
  items:              { type: mongoose.Schema.Types.Mixed },
  subtotal:           Number,
  shipping:           Number,
  grandTotal:         Number,
  deliveryStatus:     { type: String, default: 'Processing' },
  paymentStatus:      { type: String, default: 'Pending' },
  deliveryDate:       { type: String, default: '' },
  cancellationReason: { type: String, default: '' },
  createdAt:          { type: String, default: () => new Date().toISOString() },
});

const enquirySchema = new mongoose.Schema({
  id:         { type: Number, unique: true },
  name:       String,
  email:      String,
  phone:      { type: String, default: 'N/A' },
  subject:    String,
  message:    String,
  receivedAt: { type: String, default: () => new Date().toISOString() },
});

const uploadedImageSchema = new mongoose.Schema({
  filename:    { type: String, required: true, unique: true },
  contentType: { type: String, required: true },
  data:        { type: String, required: true }, // Base64 encoded
  createdAt:   { type: String, default: () => new Date().toISOString() },
});

// Avoid model re-compilation on hot-reload
const Product       = mongoose.models.Product       || mongoose.model('Product',       productSchema);
const Order         = mongoose.models.Order         || mongoose.model('Order',         orderSchema);
const Enquiry       = mongoose.models.Enquiry       || mongoose.model('Enquiry',       enquirySchema);
const UploadedImage = mongoose.models.UploadedImage || mongoose.model('UploadedImage', uploadedImageSchema);

// ─── Seed data (inserted once when the products collection is empty) ──────────

const SEED_PRODUCTS = [
  { id: 1,  name: 'Spider Lily',                  category: 'Plants',      subcategory: 'Flowering',   size: '10 inch Bag',     description: 'Beautiful flowering plant perfect for borders and ground cover.',                                                                         price: 499,  image: '/assets/SpiderLily.jpeg',         stock: 50 },
  { id: 2,  name: 'Wadelia Creepy',               category: 'Plants',      subcategory: 'Flowering',   size: '12 inch Bag',     description: 'Vibrant yellow flowering ground-cover creeper.',                                                                                        price: 899,  image: '/assets/WadeliaCreepy.jpeg',      stock: 30 },
  { id: 3,  name: 'Bird Of Paradise',             category: 'Plants',      subcategory: 'Flowering',   size: '14 inch Bag',     description: 'Striking tropical plant with exotic, vivid blooms.',                                                                                   price: 1299, image: '/assets/BirdOfParadise.jpeg',    stock: 20 },
  { id: 4,  name: 'Supari Palm',                  category: 'Plants',      subcategory: 'Palms',       size: '14 inch Bag',     description: 'Tall, elegant palm — perfect for statement plantings.',                                                                                price: 650,  image: '/assets/SupariPalm.jpeg',         stock: 40 },
  { id: 5,  name: 'Areca Palm',                   category: 'Plants',      subcategory: 'Palms',       size: '14 inch Bag',     description: 'The most popular palm for lush tropical landscaping.',                                                                                 price: 750,  image: '/assets/ArecaPalm.jpeg',          stock: 60 },
  { id: 6,  name: 'Pendanus Variegated',          category: 'Plants',      subcategory: 'Foliage',     size: '14 inch Bag',     description: 'Attractive variegated foliage with striking colour patterns.',                                                                          price: 650,  image: '/assets/PendanusVariegated.jpeg', stock: 35 },
  { id: 7,  name: 'Cristina Ficus',               category: 'Plants',      subcategory: 'Foliage',     size: '14 inch Bag',     description: 'Ornamental ficus variety ideal for landscape design.',                                                                                 price: 650,  image: '/assets/CristinaFicus.jpeg',      stock: 45 },
  { id: 8,  name: 'Plumeria Alba',                category: 'Plants',      subcategory: 'Flowering',   size: '14 inch Bag',     description: 'Fragrant flowering tree with stunning pure-white blooms.',                                                                              price: 850,  image: '/assets/PlumeriaAlba.jpeg',       stock: 25 },
  { id: 9,  name: 'Premium Neem Cake Powder',     category: 'Fertilizers', subcategory: 'Organic',     size: '1 Kg Bag',        description: '100% organic neem cake powder. Enriches soil structure and naturally protects roots from soil-borne pests and nematodes.',              price: 249,  image: '/assets/NeemCake.jpeg',           stock: 100 },
  { id: 10, name: 'Balanced NPK 19:19:19',        category: 'Fertilizers', subcategory: 'Chemical',    size: '500g Pack',       description: 'High-quality fast-acting soluble fertilizer. Promotes healthy root growth, lush green foliage, and vibrant blooms.',                   price: 180,  image: '/assets/NPKFertilizer.jpeg',      stock: 80 },
  { id: 11, name: 'Organic Seaweed Extract Liquid', category: 'Fertilizers', subcategory: 'Liquid',   size: '250 ml Bottle',   description: 'Natural liquid biostimulant rich in trace elements. Boosts immunity, stimulates flowering, and enhances nutrient absorption.',           price: 299,  image: '/assets/SeaweedExtract.jpeg',     stock: 65 },
  { id: 12, name: 'Premium Bermuda Grass Seeds',  category: 'Lawn',        subcategory: 'Grass Seeds', size: '1 Kg Pack',       description: 'Top-grade drought-resistant Bermuda grass seeds. Establishes a lush, dense, traffic-tolerant green lawn quickly.',                      price: 599,  image: '/assets/BermudaGrass.jpeg',       stock: 40 },
  { id: 13, name: 'Ergonomic Garden Soil Rake',   category: 'Lawn',        subcategory: 'Lawn Tools',  size: 'Standard Size',   description: 'Heavy-duty steel garden rake with light rust-resistant shaft and comfortable rubber grip. Essential for lawn leveling and cleanup.',    price: 499,  image: '/assets/GardenRake.jpeg',         stock: 20 },
  { id: 14, name: 'Zero-Weed Selective Lawn Herbicide', category: 'Lawn', subcategory: 'Lawn Care',   size: '500 ml Bottle',   description: 'Targeted selective spray. Eliminates common broadleaf lawn weeds effectively without affecting the grass turf.',                         price: 349,  image: '/assets/LawnHerbicide.jpeg',      stock: 35 },
];

async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    const seeds = SEED_PRODUCTS.map((p) => ({
      ...p,
      createdAt: new Date().toISOString(),
    }));
    await Product.insertMany(seeds);
    console.log('[adminDb] Seeded', seeds.length, 'products into MongoDB');
  }
}

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

function mapProductImage(product) {
  if (!product) return null;
  return {
    ...product,
    image: product.image && product.image.startsWith('/uploads/')
      ? product.image.replace('/uploads/', '/api/uploads/')
      : product.image
  };
}

export async function getProducts(category = null) {
  await connectToDatabase();
  await seedProductsIfEmpty();
  const query = category ? { category } : {};
  const products = await Product.find(query).sort({ id: 1 }).lean();
  return products.map(mapProductImage);
}

export async function getProductById(id) {
  await connectToDatabase();
  const product = await Product.findOne({ id: Number(id) }).lean();
  return mapProductImage(product);
}

export async function addProduct(product) {
  await connectToDatabase();
  const newProduct = await Product.create({
    id: Date.now(),
    ...product,
    createdAt: new Date().toISOString(),
  });
  return mapProductImage(newProduct.toObject());
}

export async function updateProduct(id, updates) {
  await connectToDatabase();
  const updated = await Product.findOneAndUpdate(
    { id: Number(id) },
    { $set: { ...updates, id: Number(id) } }, // preserve id
    { new: true }
  ).lean();
  return mapProductImage(updated);
}

export async function deleteProduct(id) {
  await connectToDatabase();
  const result = await Product.deleteOne({ id: Number(id) });
  return result.deletedCount > 0;
}

// ─── ORDERS ───────────────────────────────────────────────────────────────────

export async function getOrders() {
  await connectToDatabase();
  return Order.find({}).sort({ id: -1 }).lean(); // newest first
}

export async function addOrder(order) {
  await connectToDatabase();
  const newOrder = await Order.create({
    id: Date.now(),
    ...order,
    deliveryStatus: 'Processing',
    paymentStatus: order.paymentMethod === 'cod' ? 'Pending' : 'Verifying',
    createdAt: new Date().toISOString(),
  });
  return newOrder.toObject();
}

export async function updateOrderStatus(id, updates) {
  await connectToDatabase();
  const setFields = {};
  if (updates.deliveryStatus     !== undefined) setFields.deliveryStatus     = updates.deliveryStatus;
  if (updates.paymentStatus      !== undefined) setFields.paymentStatus      = updates.paymentStatus;
  if (updates.deliveryDate       !== undefined) setFields.deliveryDate       = updates.deliveryDate;
  if (updates.cancellationReason !== undefined) setFields.cancellationReason = updates.cancellationReason;

  const updated = await Order.findOneAndUpdate(
    { id: Number(id) },
    { $set: setFields },
    { new: true }
  ).lean();
  return updated || null;
}

// ─── ENQUIRIES ────────────────────────────────────────────────────────────────

export async function getEnquiries() {
  await connectToDatabase();
  return Enquiry.find({}).sort({ id: -1 }).lean(); // newest first
}

export async function addEnquiry(enquiry) {
  await connectToDatabase();
  const newEnquiry = await Enquiry.create({
    id: Date.now(),
    ...enquiry,
    receivedAt: new Date().toISOString(),
  });
  return newEnquiry.toObject();
}

// ─── UPLOADED IMAGES ──────────────────────────────────────────────────────────

export async function saveImage({ filename, contentType, base64Data }) {
  await connectToDatabase();
  const image = await UploadedImage.create({
    filename,
    contentType,
    data: base64Data,
    createdAt: new Date().toISOString(),
  });
  return image.toObject();
}

export async function getImage(filename) {
  await connectToDatabase();
  return UploadedImage.findOne({ filename }).lean();
}

