import { NextResponse } from 'next/server';
import { publishedUpdates } from '@/lib/ingestion/knowledgeStore';
export const dynamic='force-dynamic';
export async function GET() { return NextResponse.json({updates:publishedUpdates()}); }
