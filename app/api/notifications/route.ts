import { NextResponse } from 'next/server';
import { getNotifications, markNotificationAsRead } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role') || undefined;
    const shopId = searchParams.get('shopId') || undefined;

    const notifs = getNotifications(role, shopId);
    return NextResponse.json({ success: true, data: notifs });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Notification ID required' }, { status: 400 });
    }
    const marked = markNotificationAsRead(body.id);
    return NextResponse.json({ success: marked });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update notification' }, { status: 500 });
  }
}
