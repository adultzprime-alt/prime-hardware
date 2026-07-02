import { NextResponse } from 'next/server';
import { createSessionCookie, verifyPassword } from '@/lib/admin-auth';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!verifyPassword(password)) {
    return NextResponse.json({ error: 'Invalid password.' }, { status: 401 });
  }
  const cookie = createSessionCookie();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookie);
  return response;
}
