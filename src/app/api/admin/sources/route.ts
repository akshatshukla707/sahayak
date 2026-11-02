import { NextResponse } from 'next/server';
import { requireDemoRole } from '@/lib/auth/serverAuthorization';
import { isDomainAllowed, scrapeGovernmentUrl } from '@/lib/ingestion/firecrawl';
import { readKnowledge, recordIngestion, registerSource, reviewRevision, toggleSource } from '@/lib/ingestion/knowledgeStore';
export const dynamic='force-dynamic';
export async function GET(request:Request) { const denied=requireDemoRole(request,'admin');if(denied)return denied;return NextResponse.json({...readKnowledge(),connected:Boolean(process.env.FIRECRAWL_API_KEY) && process.env.FIRECRAWL_ENABLED!=='false'}); }
export async function POST(request:Request) {
  const denied=requireDemoRole(request,'admin');if(denied)return denied;
  const b=await request.json().catch(()=>null);
  try {
    if(b?.action==='add') {
      if(typeof b.url!=='string'||b.url.length>2048||!isDomainAllowed(b.url)||typeof b.title!=='string'||!b.title.trim()||b.title.length>180)return NextResponse.json({error:'Use an approved HTTPS government URL and a short title.'},{status:400});
      registerSource(b.url,b.title.trim());
    } else if(b?.action==='toggle' && typeof b.id==='string' && typeof b.enabled==='boolean') toggleSource(b.id,b.enabled);
    else if(b?.action==='review' && typeof b.id==='string' && ['approved','rejected'].includes(b.status)) reviewRevision(b.id,b.status);
    else if(b?.action==='refresh' && typeof b.id==='string') {
      const source=readKnowledge().sources.find(s=>s.id===b.id && s.enabled);
      if(!source)return NextResponse.json({error:'Enabled source not found.'},{status:404});
      if(!process.env.FIRECRAWL_API_KEY || process.env.FIRECRAWL_ENABLED==='false')return NextResponse.json({error:'Live ingestion is not configured. Set FIRECRAWL_API_KEY on the server.'},{status:503});
      const result=await scrapeGovernmentUrl(source.url,process.env.FIRECRAWL_API_KEY);recordIngestion(result);
      if(!result.success)return NextResponse.json({error:result.error},{status:502});
    } else return NextResponse.json({error:'Invalid operation.'},{status:400});
    return NextResponse.json({success:true});
  } catch { return NextResponse.json({error:'The source operation could not be completed.'},{status:400}); }
}
