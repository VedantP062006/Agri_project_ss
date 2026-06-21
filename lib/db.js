/**
 * lib/db.js
 * ──────────────────────────────────────────────────────────────
 * Lightweight file-based persistent store for user credentials.
 * Data is saved to `data/users.json` at the project root.
 * In production, replace with a real database (Prisma + Postgres, etc.)
 * ──────────────────────────────────────────────────────────────
 */

import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

/** Ensure the data directory and file exist. */
async function ensureFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    try {
      await fs.access(USERS_FILE);
    } catch {
      // File doesn't exist yet — seed with a demo user
      const seed = [
        {
          name: 'Demo User',
          email: 'demo@agritech.in',
          // In production store bcrypt hashes — plain text here for demo only
          password: 'demo123',
          createdAt: new Date().toISOString(),
        },
      ];
      await fs.writeFile(USERS_FILE, JSON.stringify(seed, null, 2), 'utf8');
    }
  } catch (err) {
    console.error('[db] ensureFile error:', err);
  }
}

/** Read all users from disk. */
export async function readUsers() {
  await ensureFile();
  const raw = await fs.readFile(USERS_FILE, 'utf8');
  return JSON.parse(raw); // array of user objects
}

/** Write the full users array back to disk. */
async function writeUsers(users) {
  await ensureFile();
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

/** Find a user by email (case-insensitive). */
export async function findUserByEmail(email) {
  const users = await readUsers();
  return users.find((u) => u.email === email.toLowerCase()) || null;
}

/** Create a new user and persist it. Returns the saved user (without password). */
export async function createUser({ name, email, password }) {
  const users = await readUsers();
  const newUser = {
    name,
    email: email.toLowerCase(),
    password, // ⚠️ hash with bcrypt in production
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  await writeUsers(users);
  // Return safe user object (no password)
  const { password: _pw, ...safeUser } = newUser;
  return safeUser;
}

/** Update user password in the store. */
export async function updateUserPassword(email, newPassword) {
  const users = await readUsers();
  const targetEmail = email.toLowerCase();
  const userIndex = users.findIndex((u) => u.email === targetEmail);

  if (userIndex === -1) return false;

  users[userIndex].password = newPassword;
  await writeUsers(users);
  return true;
}
