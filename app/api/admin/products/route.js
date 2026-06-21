import { getProducts, addProduct } from '@/lib/adminDb';

// GET /api/admin/products — list all products (with optional ?category= filter)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const products = await getProducts(category);
    return Response.json({ ok: true, products });
  } catch (err) {
    return Response.json({ ok: false, error: 'Failed to fetch products.' }, { status: 500 });
  }
}

// POST /api/admin/products — add a new product
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, category, subcategory, price, description, image, size, stock } = body;

    if (!name || !category || !price) {
      return Response.json({ ok: false, error: 'Name, category, and price are required.' }, { status: 400 });
    }

    const product = await addProduct({
      name,
      category,
      subcategory: subcategory || '',
      price: Number(price),
      description: description || '',
      image: image || '/assets/placeholder-plant.jpg',
      size: size || '',
      stock: Number(stock) || 0,
    });

    return Response.json({ ok: true, product });
  } catch (err) {
    return Response.json({ ok: false, error: 'Failed to add product.' }, { status: 500 });
  }
}
