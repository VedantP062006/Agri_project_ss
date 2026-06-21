import { addOrder, getOrders } from '@/lib/adminDb';

// GET /api/orders — retrieve orders for a specific customer (by email query param)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get('email');

    if (!email) {
      return Response.json({ ok: false, error: 'Email parameter is required.' }, { status: 400 });
    }

    const allOrders = await getOrders();
    const userOrders = allOrders.filter(
      (o) => o.email && o.email.toLowerCase() === email.toLowerCase()
    );

    return Response.json({ ok: true, orders: userOrders });
  } catch (err) {
    console.error('[Fetch User Orders Error]', err);
    return Response.json({ ok: false, error: 'Failed to fetch user orders.' }, { status: 500 });
  }
}

// POST /api/orders — customer places an order from cart checkout
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, address, notes, paymentMethod, upiTxnId, items, subtotal, shipping, grandTotal, email } = body;

    if (!name || !phone || !address || !items || items.length === 0) {
      return Response.json({ ok: false, error: 'Missing required order details.' }, { status: 400 });
    }

    const order = await addOrder({
      customerName: name,
      email: email || '',
      phone,
      address,
      notes: notes || '',
      paymentMethod,
      upiTxnId: upiTxnId || '',
      items,
      subtotal,
      shipping,
      grandTotal,
    });

    console.log('[New Order]', order.id, '—', name, '—', `₹${grandTotal}`);

    return Response.json({ ok: true, order });
  } catch (err) {
    console.error('[Order Error]', err);
    return Response.json({ ok: false, error: 'Failed to place order.' }, { status: 500 });
  }
}
