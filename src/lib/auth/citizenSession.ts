import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { NextResponse } from 'next/server';
import { store } from '@/lib/db/store';
import type { CitizenCredential } from '@/lib/db/store';

const deriveKey = promisify(scrypt);
export const CITIZEN_COOKIE = 'sahayak_citizen';
const SESSION_SECONDS = 8 * 3600;
export async function hashPassword(password: string, salt = randomBytes(32).toString('hex')) {
  const derived = await deriveKey(password, salt, 64) as Buffer;
  return { salt, passwordHash: derived.toString('hex') };
}
export async function checkPassword(password: string, credential?: CitizenCredential) {
  // Also derive a key for missing users to avoid a fast account-existence oracle.
  const { passwordHash } = await hashPassword(password, credential?.salt || '0'.repeat(64));
  const actual = Buffer.from(passwordHash, 'hex');
  const expected = Buffer.from(credential?.passwordHash || '0'.repeat(128), 'hex');
  return expected.length === actual.length && timingSafeEqual(expected, actual) && Boolean(credential);
}
function tokenHash(request: Request) {
  const token = request.headers.get('cookie')?.split(';').map(c => c.trim()).find(c => c.startsWith(CITIZEN_COOKIE + '='))?.slice(CITIZEN_COOKIE.length + 1);
  return token && /^[a-f0-9]{64}$/.test(token) ? createHash('sha256').update(token).digest('hex') : null;
}
export function citizenUser(request: Request) {
  const hash = tokenHash(request); const session = hash ? store.getCitizenSession(hash) : undefined;
  return session ? store.getUser(session.userId) : undefined;
}
export function establishCitizenSession(request: Request, response: NextResponse, userId: string) {
  revokeCitizenSession(request);
  const token = randomBytes(32).toString('hex');
  store.createCitizenSession(createHash('sha256').update(token).digest('hex'), userId, Date.now() + SESSION_SECONDS * 1000);
  response.cookies.set(CITIZEN_COOKIE, token, { httpOnly: true, secure: new URL(request.url).protocol === 'https:', sameSite: 'lax', path: '/', maxAge: SESSION_SECONDS });
}
export function revokeCitizenSession(request: Request) { const hash=tokenHash(request); if(hash)store.revokeCitizenSession(hash); }
export function requireSameOrigin(request: Request) {
  if (['GET','HEAD'].includes(request.method)) return null;
  if (request.headers.get('origin') !== new URL(request.url).origin) return NextResponse.json({ error:'This request could not be authorized.' },{status:403});
  return null;
}
export function requireCitizen(request: Request) {
  const origin = requireSameOrigin(request); if(origin)return { error:origin } as const;
  const user = citizenUser(request);
  if (!user) return { error:NextResponse.json({ error:'Sign in to access your private information.' },{status:401}) } as const;
  return { user } as const;
}
export function requireProfile(request: Request, profileId?: unknown) {
  const auth = requireCitizen(request); if(auth.error)return { error:auth.error } as const;
  const profile = typeof profileId==='string' && profileId ? store.getProfile(profileId) : store.getProfileByUserId(auth.user.id);
  if (!profile || profile.ownerUserId !== auth.user.id) return { error:NextResponse.json({error:'Profile not found.'},{status:404}) } as const;
  return { user:auth.user, profile } as const;
}
