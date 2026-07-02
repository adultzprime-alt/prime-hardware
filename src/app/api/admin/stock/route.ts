import { NextResponse } from 'next/server';
import { isAdminAuthed } from '@/lib/admin-auth';
import { updateVariantStock } from '@/lib/db';

export async function POST(request: Request) {
  if (!isAdminAuthed(request)) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const body = await request.json().catch(() => null);
  const variantId = typeof body?.variantId === 'string' ? body.variantId : '';
  const stock = Number(body?.stock);
  const reason = typeof body?.reason === 'string' ? body.reason : '';

  if (!variantId) return NextResponse.json({ error: 'Variant ID is required.' }, { status: 400 });
  if (!Number.isFinite(stock) || stock < 0) return NextResponse.json({ error: 'Stock must be a non-negative number.' }, { status: 400 });

  try {
    await updateVariantStock(variantId, Math.floor(stock), reason);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unable to update stock.' }, { status: 500 });
  }
}
