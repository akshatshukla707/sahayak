import { NextResponse } from 'next/server';
import { equalSecret } from '@/lib/auth/staffSession';
import { readKnowledge, recordIngestion } from '@/lib/ingestion/knowledgeStore';
import { scrapeGovernmentUrl } from '@/lib/ingestion/firecrawl';
export const dynamic='force-dynamic';
export async function POST(request: Request) {
  const key=process.env.SOURCE_REFRESH_SECRET;
  if(!key || !equalSecret(request.headers.get('authorization') || '',`Bearer ${key}`))return NextResponse.json({error:'Unauthorized'},{status:401});
  if(!process.env.FIRECRAWL_API_KEY || process.env.FIRECRAWL_ENABLED==='false')return NextResponse.json({error:'Ingestion not configured'},{status:503});
  const due=readKnowledge().sources.filter(s=>s.enabled&&(!s.lastChecked||Date.now()-Date.parse(s.lastChecked)>s.refreshHours*3600000)).slice(0,3);
  for(const source of due)recordIngestion(await scrapeGovernmentUrl(source.url,process.env.FIRECRAWL_API_KEY));
  return NextResponse.json({attempted:due.length});
}
