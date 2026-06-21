import { getEnquiries } from '@/lib/adminDb';

// GET /api/admin/enquiries — list all contact enquiries
export async function GET() {
  try {
    const enquiries = await getEnquiries();
    return Response.json({ ok: true, enquiries });
  } catch (err) {
    return Response.json({ ok: false, error: 'Failed to fetch enquiries.' }, { status: 500 });
  }
}
