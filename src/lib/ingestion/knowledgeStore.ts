import fs from 'node:fs';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { RECOMMENDED_INGESTION_TARGETS, type IngestionResult } from './firecrawl';

export interface SourceRecord {
  id: string; url: string; title: string; enabled: boolean;
  status: 'not_checked' | 'healthy' | 'failed' | 'disabled';
  lastChecked: string | null; lastError: string | null;
  hash: string | null; refreshHours: number;
}
export interface SourceRevision {
  id: string; sourceId: string; url: string; title: string; markdown: string;
  hash: string; previousId: string | null; checkedAt: string;
  status: 'pending' | 'approved' | 'rejected'; reviewedAt: string | null;
}
interface KnowledgeData { version: 1; sources: SourceRecord[]; revisions: SourceRevision[]; }
const file = path.join(process.cwd(), 'data', 'knowledge_sources.json');
function load(): KnowledgeData {
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file,'utf8'));
  return { version:1, sources: RECOMMENDED_INGESTION_TARGETS.map(t=>({id:createHash('sha256').update(t.url).digest('hex').slice(0,16),url:t.url,title:t.schemeHint || t.domain, enabled:true,status:'not_checked',lastChecked:null,lastError:null,hash:null,refreshHours:24})), revisions:[] };
}
function save(data: KnowledgeData) {
  fs.mkdirSync(path.dirname(file),{recursive:true});
  if (fs.existsSync(file)) fs.copyFileSync(file,file+'.bak');
  fs.writeFileSync(file+'.tmp',JSON.stringify(data,null,2)); fs.renameSync(file+'.tmp',file);
}
export function readKnowledge() { return load(); }
export function registerSource(url: string, title: string) {
  const d=load(); const normalized=new URL(url).href;
  const existing=d.sources.find(s=>new URL(s.url).href===normalized); if(existing)return existing;
  const record: SourceRecord={id:randomUUID(),url:normalized,title,enabled:true,status:'not_checked',lastChecked:null,lastError:null,hash:null,refreshHours:24};
  d.sources.push(record);save(d);return record;
}
export function toggleSource(id:string, enabled:boolean) { const d=load();const source=d.sources.find(s=>s.id===id);if(!source)throw Error('Source not found');source.enabled=enabled;source.status=enabled?'not_checked':'disabled';save(d); }
export function recordIngestion(result: IngestionResult) {
  const d=load();const source=d.sources.find(s=>new URL(s.url).href===new URL(result.url).href);if(!source)return;
  source.lastChecked=result.scrapedAt;source.status=result.success?'healthy':'failed';source.lastError=result.error || null;
  if(result.success && result.markdown) {
    const hash=createHash('sha256').update(result.markdown.trim()).digest('hex');
    if(hash!==source.hash) {
      const previous=d.revisions.filter(r=>r.sourceId===source.id).at(-1);
      d.revisions.push({id:randomUUID(),sourceId:source.id,url:source.url,title:result.title || source.title,markdown:result.markdown,hash,previousId:previous?.id || null,checkedAt:result.scrapedAt,status:'pending',reviewedAt:null});
      source.hash=hash;
    }
  }
  save(d);
}
export function reviewRevision(id:string,status:'approved'|'rejected') { const d=load();const revision=d.revisions.find(r=>r.id===id);if(!revision)throw Error('Revision not found');if(revision.status!=='pending')throw Error('Already reviewed');revision.status=status;revision.reviewedAt=new Date().toISOString();save(d); }
export function publishedUpdates() { return load().revisions.filter(r=>r.status==='approved').sort((a,b)=>(b.reviewedAt || '').localeCompare(a.reviewedAt || '')).slice(0,10).map(r=>({id:r.id,title:r.title,url:r.url,at:r.reviewedAt})); }
