/**
 * lib/mongoose.js
 * ─────────────────────────────────────────────────────────────
 * Singleton MongoDB connection for Next.js / Vercel serverless.
 * Caches the connection on the global object so it is reused
 * across hot-reloads in dev and across invocations in production.
 * ─────────────────────────────────────────────────────────────
 */

import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable in your Vercel project settings.'
  );
}

/** @type {{ conn: typeof mongoose | null, promise: Promise<typeof mongoose> | null }} */
let cached = global._mongoose;

if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      // Vercel serverless: fail fast instead of hanging indefinitely
      connectTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 20000,
      // One connection per serverless function instance is sufficient
      maxPoolSize: 1,
    };
    cached.promise = mongoose.connect(MONGODB_URI, opts).then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    // Reset so the next request retries the connection
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
