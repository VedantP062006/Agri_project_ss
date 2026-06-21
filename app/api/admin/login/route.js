// Admin login API — validates against hardcoded credentials
const ADMIN_EMAIL = 'adminrnagritech@gmail.com';
const ADMIN_PASSWORD = 'admin@123';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json({ ok: false, error: 'Email and password are required.' }, { status: 400 });
    }

    if (email.toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      return Response.json({ ok: false, error: 'Invalid admin credentials.' }, { status: 401 });
    }

    // Generate a simple session token (demo only — use JWT in production)
    const token = Buffer.from(`${ADMIN_EMAIL}:${Date.now()}`).toString('base64');

    return Response.json({
      ok: true,
      token,
      admin: { email: ADMIN_EMAIL, name: 'R.N. Agritech Admin' },
    });
  } catch (err) {
    return Response.json({ ok: false, error: 'Server error.' }, { status: 500 });
  }
}
