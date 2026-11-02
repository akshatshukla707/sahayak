import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import { requireProfile } from '@/lib/auth/citizenSession';
import { validFact } from '@/lib/auth/profileValidation';
export const dynamic='force-dynamic';
export async function GET(request: Request) {
  const access=requireProfile(request,new URL(request.url).searchParams.get('profileId'));
  if(access.error)return access.error;
  return NextResponse.json({user:access.user,profile:access.profile,activeRole:'citizen'},{headers:{'Cache-Control':'no-store'}});
}
export async function PUT(request: Request) {
  const body=await request.json().catch(()=>null);
  const access=requireProfile(request,body?.profileId);if(access.error)return access.error;
  if(!body||!validFact(body.factKey,body.value))return NextResponse.json({error:'Enter a valid profile value.'},{status:400});
  const {factKey,value}=body;
  const valueType=Array.isArray(value)?'array':typeof value==='object'&&value?'range':typeof value==='number'?'number':typeof value==='boolean'?'boolean':'string';
  try {
    const fact=store.updateProfileFact(access.profile.id,{key:factKey,value,valueType,provenance:'citizen_entered',verificationStatus:'unverified'});
    return NextResponse.json({success:true,fact,profile:store.getProfile(access.profile.id)});
  }catch{return NextResponse.json({error:'Your profile could not be saved. Please retry.'},{status:503});}
}
