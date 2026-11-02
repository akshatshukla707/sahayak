import { NextResponse } from 'next/server';
import { publishedUpdates } from '@/lib/ingestion/knowledgeStore';
export const dynamic='force-dynamic';
export async function GET() {
  const announcements=publishedUpdates().map(u=>({id:u.id,titleEn:'Official source reviewed',titleHi:'आधिकारिक स्रोत की समीक्षा हुई',messageEn:u.title,messageHi:u.title,priority:'INFO',category:'VERIFICATION',effectiveDate:u.at,publishedAt:u.at,actionUrl:u.url}));
  return NextResponse.json({success:true,count:announcements.length,announcements});
}
