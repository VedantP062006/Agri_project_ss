import { getOrders, updateOrderStatus } from '@/lib/adminDb';

// GET /api/admin/orders — list all orders
export async function GET() {
  try {
    const orders = await getOrders();
    return Response.json({ ok: true, orders });
  } catch (err) {
    return Response.json({ ok: false, error: 'Failed to fetch orders.' }, { status: 500 });
  }
}

// PUT /api/admin/orders — update order status and details (delivery/payment/date/cancellation)
export async function PUT(request) {
  try {
    const { id, deliveryStatus, paymentStatus, deliveryDate, cancellationReason } = await request.json();

    if (!id) {
      return Response.json({ ok: false, error: 'Order ID is required.' }, { status: 400 });
    }

    const updated = await updateOrderStatus(id, { deliveryStatus, paymentStatus, deliveryDate, cancellationReason });

    if (!updated) {
      return Response.json({ ok: false, error: 'Order not found.' }, { status: 404 });
    }

    return Response.json({ ok: true, order: updated });
  } catch (err) {
    return Response.json({ ok: false, error: 'Failed to update order.' }, { status: 500 });
  }
}
