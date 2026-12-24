import { NextResponse } from 'next/server';
import { getProducts, saveProduct } from '@/lib/db';
import { Product } from '@/lib/types';

export async function GET() {
  try {
    const products = getProducts();
    return NextResponse.json({ success: true, data: products });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.name || !body.category || !body.mrp || !body.wholesalePrice) {
      return NextResponse.json({ success: false, error: 'Missing required product fields' }, { status: 400 });
    }

    const newProduct: Product = {
      id: body.id || `hal-cust-${Date.now().toString().slice(-4)}`,
      name: body.name,
      hindiName: body.hindiName || '',
      category: body.category,
      packSize: body.packSize || '1 Unit',
      mrp: Number(body.mrp),
      wholesalePrice: Number(body.wholesalePrice),
      casePack: Number(body.casePack) || 24,
      stockCartons: Number(body.stockCartons) || 50,
      isAvailable: body.isAvailable ?? true,
      hsnCode: body.hsnCode || '2106 90 99',
      gstRate: Number(body.gstRate) || 12,
      image: body.image || 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=600&auto=format&fit=crop&q=80',
      description: body.description || '',
      minOrderQty: Number(body.minOrderQty) || 1,
      badge: body.badge || undefined
    };

    const saved = saveProduct(newProduct);
    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to create product' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Product ID required' }, { status: 400 });
    }
    const saved = saveProduct(body);
    return NextResponse.json({ success: true, data: saved });
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 });
  }
}
