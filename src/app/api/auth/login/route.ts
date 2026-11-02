import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import { checkPassword, establishCitizenSession, requireSameOrigin } from '@/lib/auth/citizenSession';
import { allowRequest } from '@/lib/auth/requestLimit';
import { createHash } from 'node:crypto';
export async function POST(request: Request) {
  const denied=requireSameOrigin(request);if(denied)return denied;
  if(!allowRequest('citizen-login',60,60000))return NextResponse.json({error:'Please try again in a minute.',code:'RATE_LIMITED'},{status:429});
  const b=await request.json().catch(()=>null);
  const email=typeof b?.email==='string'?b.email.trim().toLowerCase():'';
  if(email.length>254||!email||typeof b?.password!=='string'||b.password.length>128)return NextResponse.json({error:'Email or password is incorrect.',code:'INVALID_CREDENTIALS'},{status:401});
  const key=createHash('sha256').update(email).digest('hex');
  if(!allowRequest('citizen-login:'+key,10,60000))return NextResponse.json({error:'Please try again in a minute.',code:'RATE_LIMITED'},{status:429});
  try {
    const credential=store.getCitizenCredential(email);
    if(!await checkPassword(b.password,credential))return NextResponse.json({error:'Email or password is incorrect.',code:'INVALID_CREDENTIALS'},{status:401});
    const user=store.getUser(credential!.userId);const profile=user?store.getProfileByUserId(user.id):undefined;
    if(!user||user.disabledAt||!profile)return NextResponse.json({error:'Email or password is incorrect.',code:'INVALID_CREDENTIALS'},{status:401});
    const res=NextResponse.json({user,profile},{headers:{'Cache-Control':'no-store'}});
    establishCitizenSession(request,res,user.id);return res;
  } catch { return NextResponse.json({error:'Sign-in is temporarily unavailable.',code:'UNAVAILABLE'},{status:503}); }
}
