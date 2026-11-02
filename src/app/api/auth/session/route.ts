import { NextResponse } from "next/server";
import { STAFF_COOKIE, createStaffSession, equalSecret, staffRole } from "@/lib/auth/staffSession";
import { allowRequest } from "@/lib/auth/requestLimit";
import { citizenUser, revokeCitizenSession, CITIZEN_COOKIE } from '@/lib/auth/citizenSession';
import { store } from '@/lib/db/store';
export async function GET(request: Request) {
  const user=citizenUser(request);
  return NextResponse.json({ user:user || null, profile:user?store.getProfileByUserId(user.id) || null:null, role: staffRole(request.headers.get('cookie')), configured: Boolean(process.env.ADMIN_ACCESS_KEY && (process.env.SESSION_SECRET?.length || 0) >= 32) }, { headers: { 'Cache-Control': 'no-store' } });
}
export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  if (!allowRequest('staff-login', 10, 60000)) return NextResponse.json({ error: 'Too many attempts. Try again in a minute.' }, { status: 429 });
  const body = await request.json().catch(() => null);
  const role = body?.role === 'csc_operator' ? 'csc_operator' : 'admin';
  const secret = role === 'admin' ? process.env.ADMIN_ACCESS_KEY : process.env.CSC_ACCESS_KEY;
  if (!secret || (process.env.SESSION_SECRET?.length || 0) < 32) return NextResponse.json({ error: 'Staff access is not configured on this server.' }, { status: 503 });
  if (typeof body?.key !== 'string' || body.key.length > 1024 || !equalSecret(body.key, secret)) return NextResponse.json({ error: 'Sign-in failed.' }, { status: 401 });
  const res = NextResponse.json({ role });
  res.cookies.set(STAFF_COOKIE, createStaffSession(role), { httpOnly: true, secure: process.env.NODE_ENV === 'production' && new URL(request.url).protocol === 'https:', sameSite: 'strict', path: '/', maxAge: 8 * 3600 });
  return res;
}
export async function DELETE(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  revokeCitizenSession(request);
  const res = NextResponse.json({ success: true }); res.cookies.delete(STAFF_COOKIE); res.cookies.delete(CITIZEN_COOKIE); return res;
}
