import { NextResponse } from 'next/server';
import { SYSTEM_ANNOUNCEMENTS } from '@/lib/db/announcements';

export async function GET() {
  return NextResponse.json({
    success: true,
    count: SYSTEM_ANNOUNCEMENTS.length,
    announcements: SYSTEM_ANNOUNCEMENTS,
  });
}
