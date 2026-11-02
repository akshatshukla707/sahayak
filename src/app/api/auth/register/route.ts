import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import { establishCitizenSession, hashPassword, requireSameOrigin } from '@/lib/auth/citizenSession';
import { allowRequest } from '@/lib/auth/requestLimit';
export async function POST(request: Request) {
  const denied=requireSameOrigin(request);if(denied)return denied;
  if(!allowRequest('citizen-register',20,60000))return NextResponse.json({error:'Please wait a minute before trying again.',code:'RATE_LIMITED'},{status:429});
  const b=await request.json().catch(()=>null);
  const email=typeof b?.email==='string'?b.email.trim().toLowerCase():'';
  const name=typeof b?.name==='string'?b.name.trim():'';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254||name.length<2||name.length>100||typeof b?.password!=='string'||b.password.length<12||b.password.length>128||b.consent!==true)return NextResponse.json({error:'Enter your name, a valid email and a password of 12–128 characters, and confirm account storage.',code:'INVALID_INPUT'},{status:400});
  try {
    if(store.getCitizenCredential(email))return NextResponse.json({error:'An account cannot be created with these details. Try signing in.',code:'ACCOUNT_EXISTS'},{status:409});
    const {salt,passwordHash}=await hashPassword(b.password);
    const {user,profile}=store.registerCitizen(email,name,passwordHash,salt,b.language==='hi'?'hi':'en');
    const res=NextResponse.json({user,profile},{status:201,headers:{'Cache-Control':'no-store'}});
    establishCitizenSession(request,res,user.id);return res;
  } catch (e) { if(e instanceof Error && e.message==='ACCOUNT_EXISTS')return NextResponse.json({error:'An account cannot be created with these details.',code:'ACCOUNT_EXISTS'},{status:409});return NextResponse.json({error:'Account creation is temporarily unavailable.',code:'UNAVAILABLE'},{status:503}); }
}
