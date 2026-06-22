/**
 * lib/db.js
 * ─────────────────────────────────────────────────────────────
 * MongoDB-backed user store — replaces the old fs/JSON approach.
 * Exports the exact same function signatures so no API route
 * files need to change.
 * ─────────────────────────────────────────────────────────────
 */

import mongoose from 'mongoose';
import { connectToDatabase } from './mongoose';

// ─── Schema ──────────────────────────────────────────────────

const userSchema = new mongoose.Schema({
  name:      { type: String, required: true, trim: true },
  email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:  { type: String, required: true },
  createdAt: { type: String, default: () => new Date().toISOString() },
});

// Avoid model re-compilation on hot-reload
const User = mongoose.models.User || mongoose.model('User', userSchema);

// ─── Public API (same signatures as the old file-based version) ──

/** Read all users from the database. */
export async function readUsers() {
  await connectToDatabase();
  return User.find({}).lean();
}

/** Find a single user by email (case-insensitive). Returns null if not found. */
export async function findUserByEmail(email) {
  await connectToDatabase();
  return User.findOne({ email: email.toLowerCase().trim() }).lean();
}

/**
 * Create a new user and persist it.
 * Returns the saved user object WITHOUT the password field.
 */
export async function createUser({ name, email, password }) {
  await connectToDatabase();
  const newUser = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password, // ⚠️ hash with bcrypt in production
    createdAt: new Date().toISOString(),
  });

  // Strip password before returning
  const { password: _pw, __v, ...safeUser } = newUser.toObject();
  return safeUser;
}

/** Update a user's password. Returns true on success, false if user not found. */
export async function updateUserPassword(email, newPassword) {
  await connectToDatabase();
  const result = await User.updateOne(
    { email: email.toLowerCase().trim() },
    { $set: { password: newPassword } }
  );
  return result.matchedCount > 0;
}
