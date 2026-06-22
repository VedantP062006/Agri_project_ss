// Temporary diagnostic endpoint — remove after debugging
import { connectToDatabase } from '@/lib/mongoose';

export async function GET() {
  try {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      return Response.json({
        ok: false,
        stage: 'env',
        error: 'MONGODB_URI is not set in environment variables',
      }, { status: 500 });
    }

    // Mask credentials for safe display
    const maskedUri = uri.replace(/:\/\/([^:]+):([^@]+)@/, '://<user>:<pass>@');

    await connectToDatabase();

    return Response.json({
      ok: true,
      message: 'MongoDB connected successfully!',
      uri: maskedUri,
    });
  } catch (err) {
    return Response.json({
      ok: false,
      stage: 'connection',
      error: err.message,
      code: err.code || null,
    }, { status: 500 });
  }
}
