import { NextResponse } from 'next/server';
import { requireDemoRole } from '@/lib/auth/serverAuthorization';
import { readKnowledge, recordIngestion } from '@/lib/ingestion/knowledgeStore';
import { scrapeGovernmentUrl } from '@/lib/ingestion/firecrawl';
export const dynamic='force-dynamic';
export async function POST(request:Request) {
  const denied=requireDemoRole(request,'admin');if(denied)return denied;
  if(!process.env.FIRECRAWL_API_KEY || process.env.FIRECRAWL_ENABLED==='false')return NextResponse.json({error:'Live ingestion requires a server-side Firecrawl API key.'},{status:503});
  const before=readKnowledge();const sources=before.sources.filter(s=>s.enabled).slice(0,3);
  let succeeded=0;
  for(const source of sources) {const result=await scrapeGovernmentUrl(source.url,process.env.FIRECRAWL_API_KEY);recordIngestion(result);if(result.success)succeeded++;}
  return NextResponse.json({success:true,scanned:sources.length,succeeded,newProposals:readKnowledge().revisions.length-before.revisions.length});
}
