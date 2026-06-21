import { findUserByEmail, createUser } from '@/lib/db';

export async function POST(request) {
  try {
    const { name, email, password } = await request.json();

    // ── Validation ────────────────────────────────────────────
    if (!name || !email || !password) {
      return Response.json(
        { ok: false, error: 'All fields are required.' },
        { status: 400 }
      );
    }

    if (name.trim().length < 2) {
      return Response.json(
        { ok: false, error: 'Name must be at least 2 characters.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json(
        { ok: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { ok: false, error: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    // ── Duplicate check ───────────────────────────────────────
    const existing = await findUserByEmail(email);
    if (existing) {
      return Response.json(
        { ok: false, error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    // ── Persist new user ──────────────────────────────────────
    const user = await createUser({ name: name.trim(), email, password });

    return Response.json({ ok: true, user }, { status: 201 });
  } catch (err) {
    console.error('[register]', err);
    return Response.json(
      { ok: false, error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}
