import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return Response.json({ ok: false, error: 'No file uploaded.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Save the file in the public/uploads folder
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    
    // Ensure the folder exists
    await mkdir(uploadDir, { recursive: true });

    // Generate unique name or use sanitized file name
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const filename = `${timestamp}-${sanitizedName}`;
    const filePath = path.join(uploadDir, filename);

    await writeFile(filePath, buffer);

    // Return the public-facing URL
    const imageUrl = `/api/uploads/${filename}`;
    return Response.json({ ok: true, imageUrl });
  } catch (error) {
    console.error('File upload error:', error);
    return Response.json({ ok: false, error: 'File upload failed.' }, { status: 500 });
  }
}
