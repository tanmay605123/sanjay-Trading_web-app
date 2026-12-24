import { NextResponse } from 'next/server';
import { resetDb } from '@/lib/db';

export async function POST() {
  try {
    const data = resetDb();
    return NextResponse.json({ success: true, message: 'Database reset to initial Haldiram seed data', data });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to reset database' }, { status: 500 });
  }
}
