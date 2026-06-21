import { findUserByEmail } from '@/lib/db';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    // ── Validation ────────────────────────────────────────────
    if (!email || !password) {
      return Response.json(
        { ok: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    // ── Intercept admin credentials ───────────────────────────
    const ADMIN_EMAIL = 'adminrnagritech@gmail.com';
    const ADMIN_PASSWORD = 'admin@123';
    if (email.toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const token = Buffer.from(`${ADMIN_EMAIL}:${Date.now()}`).toString('base64');
      return Response.json({
        ok: true,
        isAdmin: true,
        token,
        user: { name: 'R.N. Agritech Admin', email: ADMIN_EMAIL },
      }, { status: 200 });
    }

    // ── Look up user in persistent store ──────────────────────
    const stored = await findUserByEmail(email);

    if (!stored || stored.password !== password) {
      return Response.json(
        { ok: false, error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    // ── Return safe user object (no password) ─────────────────
    const user = { name: stored.name, email: stored.email };
    return Response.json({ ok: true, user }, { status: 200 });
  } catch (err) {
    console.error('[login]', err);
    return Response.json(
      { ok: false, error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}
