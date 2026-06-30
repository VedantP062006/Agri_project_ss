import { saveImage } from '@/lib/adminDb';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return Response.json({ ok: false, error: 'No file uploaded.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Data = buffer.toString('base64');

    // Determine content type
    const ext = file.name.split('.').pop().toLowerCase();
    const contentTypes = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
      svg: 'image/svg+xml',
    };
    const contentType = contentTypes[ext] || 'application/octet-stream';

    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const filename = `${timestamp}-${sanitizedName}`;

    // Save to MongoDB
    await saveImage({ filename, contentType, base64Data });

    // Return the public-facing URL
    const imageUrl = `/api/uploads/${filename}`;
    return Response.json({ ok: true, imageUrl });
  } catch (error) {
    console.error('File upload error:', error);
    return Response.json({ ok: false, error: 'File upload failed.' }, { status: 500 });
  }
}
