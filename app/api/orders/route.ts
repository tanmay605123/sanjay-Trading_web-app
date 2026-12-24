import { NextResponse } from 'next/server';
import { getOrders, createOrder } from '@/lib/db';
import { sendInvoiceNotifications } from '@/lib/invoiceNotification';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const shopId = searchParams.get('shopId') || undefined;
    const status = searchParams.get('status') || undefined;

    const orders = getOrders(shopId, status);
    return NextResponse.json({ success: true, data: orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body.items || body.items.length === 0) {
      return NextResponse.json({ success: false, error: 'Cart cannot be empty' }, { status: 400 });
    }

    const created = createOrder(body);
    const invoiceNotifications = await sendInvoiceNotifications(created);
    return NextResponse.json({ success: true, data: created, invoiceNotifications }, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ success: false, error: 'Failed to create order' }, { status: 500 });
  }
}
