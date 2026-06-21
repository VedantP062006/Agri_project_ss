import { updateUserPassword } from '@/lib/db';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return Response.json(
        { ok: false, error: 'Email and new password are required.' },
        { status: 400 }
      );
    }

    if (password.length < 4) {
      return Response.json(
        { ok: false, error: 'Password must be at least 4 characters long.' },
        { status: 400 }
      );
    }

    const success = await updateUserPassword(email, password);

    if (!success) {
      return Response.json(
        { ok: false, error: 'User not found. Cannot reset password.' },
        { status: 404 }
      );
    }

    return Response.json({
      ok: true,
      message: 'Password has been reset successfully.',
    }, { status: 200 });

  } catch (err) {
    console.error('[reset-password]', err);
    return Response.json(
      { ok: false, error: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}
