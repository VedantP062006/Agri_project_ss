import { getImage } from '@/lib/adminDb';

export async function GET(request, { params }) {
  try {
    const { filename } = await params;

    // Look up the image in MongoDB
    const image = await getImage(filename);

    if (!image) {
      return new Response('Image not found', { status: 404 });
    }

    // Convert Base64 back to binary
    const buffer = Buffer.from(image.data, 'base64');

    return new Response(buffer, {
      headers: {
        'Content-Type': image.contentType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Image serving error:', error);
    return new Response('Image not found', { status: 404 });
  }
}
