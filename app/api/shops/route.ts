import { NextResponse } from 'next/server';
import { getShops, saveShop } from '@/lib/db';

export async function GET() {
  try {
    const shops = getShops();
    return NextResponse.json({ success: true, data: shops });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch shops' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.shopName || !body.ownerName || !body.phone) {
      return NextResponse.json({ success: false, error: 'Shop Name, Owner Name and Phone are required' }, { status: 400 });
    }
    const saved = saveShop(body);
    return NextResponse.json({ success: true, data: saved }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to register shop' }, { status: 500 });
  }
}
