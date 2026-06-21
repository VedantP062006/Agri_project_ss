// Contact form API — persists enquiries to data/enquiries.json for admin panel
import { addEnquiry } from '@/lib/adminDb';

export async function POST(request) {
  try {
    const { name, email, phone, subject, message } = await request.json();

    if (!name || !email || !subject || !message) {
      return Response.json({ ok: false, error: 'Please fill in all required fields.' }, { status: 400 });
    }

    const enquiry = await addEnquiry({
      name,
      email,
      phone: phone || 'N/A',
      subject,
      message,
    });

    console.log('[Contact Enquiry]', enquiry);

    return Response.json({
      ok: true,
      message: 'Thank you! We will get back to you within 24 hours.',
    });
  } catch (err) {
    return Response.json({ ok: false, error: 'Server error. Please try again.' }, { status: 500 });
  }
}

// GET endpoint to list enquiries (admin use)
export async function GET() {
  const { getEnquiries } = await import('@/lib/adminDb');
  const enquiries = await getEnquiries();
  return Response.json({ ok: true, enquiries });
}
