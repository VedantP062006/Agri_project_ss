import { updateProduct, deleteProduct } from '@/lib/adminDb';

// PUT /api/admin/products/[id] — update a product
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = await updateProduct(Number(id), body);

    if (!updated) {
      return Response.json({ ok: false, error: 'Product not found.' }, { status: 404 });
    }

    return Response.json({ ok: true, product: updated });
  } catch (err) {
    return Response.json({ ok: false, error: 'Failed to update product.' }, { status: 500 });
  }
}

// DELETE /api/admin/products/[id] — remove a product
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const deleted = await deleteProduct(Number(id));

    if (!deleted) {
      return Response.json({ ok: false, error: 'Product not found.' }, { status: 404 });
    }

    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: 'Failed to delete product.' }, { status: 500 });
  }
}
