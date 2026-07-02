import { NextResponse } from 'next/server';
import { isAdminAuthed } from '@/lib/admin-auth';
import { adminUpdateOrderStatus, getOrder } from '@/lib/db';

type Params = { params: Promise<{ ref: string }> };

export async function POST(request: Request, { params }: Params) {
  if (!isAdminAuthed(request)) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { ref } = await params;
  const body = await request.json().catch(() => null);
  const status = typeof body?.status === 'string' ? body.status : '';
  if (!['pending', 'completed', 'cancelled', 'refunded'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
  }

  // If marking completed, decrement stock idempotently (same path the webhook uses).
  if (status === 'completed') {
    const { order } = await getOrder(ref);
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    if (order.status !== 'completed') {
      const { decrementStockForOrder } = await import('@/lib/db');
      const res = await decrementStockForOrder(order.id);
      if (!res.ok) console.error('Stock decrement failed', { ref, reason: res.reason });
    }
  }

  const updated = await adminUpdateOrderStatus(ref, status as never);
  if (!updated) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  return NextResponse.json({ ok: true, order: updated });
}
