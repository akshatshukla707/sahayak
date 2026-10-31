import { NextResponse } from 'next/server';
import { INDIAN_STATES_AND_UTS, CENTRAL_GOVERNMENT_METADATA } from '@/lib/db/geoRegistry';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type'); // 'STATE' | 'UT' | null

    let results = INDIAN_STATES_AND_UTS;
    if (type === 'STATE' || type === 'UT') {
      results = results.filter((item) => item.type === type);
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      central: CENTRAL_GOVERNMENT_METADATA,
      count: results.length,
      data: results,
    });
  } catch (error) {
    console.error('Failed to get states/UTs:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
