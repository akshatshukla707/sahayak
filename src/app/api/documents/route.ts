import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import { requireProfile } from '@/lib/auth/citizenSession';
import type { DocumentType } from '@/lib/db/models';
export const dynamic='force-dynamic';
export async function GET(request:Request) {
  const access=requireProfile(request,new URL(request.url).searchParams.get('profileId'));if(access.error)return access.error;
  return NextResponse.json({documents:store.getDocuments(access.profile.id)},{headers:{'Cache-Control':'no-store'}});
}
export async function POST(request:Request) {
  const body=await request.json().catch(()=>null);
  const access=requireProfile(request,body?.profileId);if(access.error)return access.error;
  const {documentType,filename,sizeBytes,mimeType}=body || {};
  const types=['aadhaar_card','pan_card','income_certificate','caste_certificate','domicile_certificate','bank_passbook','ration_card','land_record','disability_certificate','educational_certificate','other'];
  if(!types.includes(documentType)||typeof filename!=='string'||!filename.trim()||filename.length>255||/[\\/\x00-\x1f]/.test(filename)||typeof sizeBytes!=='number'||!Number.isFinite(sizeBytes)||sizeBytes<0)return NextResponse.json({error:'Enter valid document details.'},{status:400});
  if(sizeBytes>10*1024*1024)return NextResponse.json({error:'Documents must be 10MB or smaller.'},{status:413});
  if(!['application/pdf','image/png','image/jpeg','image/webp'].includes(mimeType))return NextResponse.json({error:'Unsupported document format.'},{status:415});
  try {
    // Metadata-only prototype: never fabricate extracted identity, income or land facts.
    const doc=store.addDocument({profileId:access.profile.id,documentType:documentType as DocumentType,originalFilename:filename,mimeType,sizeBytes,extractionState:'none',reviewState:'pending_review',storageKey:`metadata/${crypto.randomUUID()}`,extractedData:{}});
    return NextResponse.json({success:true,document:doc,notice:'Document details saved. File contents and OCR are not stored or processed by this prototype.'});
  }catch{return NextResponse.json({error:'Document details could not be saved.'},{status:503});}
}
export async function DELETE(request:Request) {
  const params=new URL(request.url).searchParams;const access=requireProfile(request,params.get('profileId'));if(access.error)return access.error;
  const id=params.get('id');if(!id||!store.getDocuments(access.profile.id).some(d=>d.id===id))return NextResponse.json({error:'Document not found.'},{status:404});
  return NextResponse.json({success:store.deleteDocument(id)});
}
