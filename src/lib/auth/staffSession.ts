import { createHmac, timingSafeEqual } from "node:crypto";
export const STAFF_COOKIE = "sahayak_staff";
export function equalSecret(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function createStaffSession(role: "admin" | "csc_operator") {
  const key = process.env.SESSION_SECRET;
  if (!key || key.length < 32) throw new Error("Session signing is not configured");
  const payload = Buffer.from(JSON.stringify({ role, expires: Date.now() + 8 * 3600000 })).toString("base64url");
  return payload + "." + createHmac("sha256", key).update(payload).digest("base64url");
}
export function staffRole(cookie: string | null): "admin" | "csc_operator" | null {
  try {
    const token = cookie?.split(';').map(v => v.trim()).find(v => v.startsWith(STAFF_COOKIE + '='))?.slice(STAFF_COOKIE.length + 1);
    const key = process.env.SESSION_SECRET;
    if (!token || !key || key.length < 32) return null;
    const [payload, signature] = token.split('.');
    if (!signature || !equalSecret(signature, createHmac('sha256', key).update(payload).digest('base64url'))) return null;
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return session.expires > Date.now() && ['admin','csc_operator'].includes(session.role) ? session.role : null;
  } catch { return null; }
}
