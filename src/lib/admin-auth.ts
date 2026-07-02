import * as crypto from 'crypto';

const COOKIE_NAME = 'ph-admin';
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12h

function sessionSecret() {
  // Prefer a dedicated secret; fall back to the admin password so it works out-of-the-box.
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
}

function isConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function sign(payload: string) {
  const sig = crypto.createHmac('sha256', sessionSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

function verify(token: string): boolean {
  const secret = sessionSecret();
  if (!secret) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sig, 'hex'))) return false;
  const expiry = Number(payload);
  if (!Number.isFinite(expiry) || Date.now() > expiry) return false;
  return true;
}

export function createSessionCookie() {
  const expiry = Date.now() + SESSION_TTL_MS;
  return {
    name: COOKIE_NAME,
    value: sign(String(expiry)),
    path: '/',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_MS / 1000,
  };
}

export function clearSessionCookie() {
  return { name: COOKIE_NAME, value: '', path: '/', httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', maxAge: 0 };
}

export function verifyPassword(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  if (password.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(password), Buffer.from(expected));
}

export function isAdminAuthed(request: Request) {
  if (!isConfigured()) return false;
  const cookie = request.headers.get('cookie') ?? '';
  const token = cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1);
  if (!token) return false;
  return verify(token);
}

/** Server-component / route-handler check using next/headers cookies. */
export async function isAdminAuthedServer() {
  if (!isConfigured()) return false;
  const { cookies } = await import('next/headers');
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return false;
  return verify(token);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
export const adminIsConfigured = isConfigured;
