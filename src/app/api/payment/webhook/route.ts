import { NextResponse } from 'next/server';
import { verifyEpaygamesSignature } from '@/lib/epaygames';
import { decrementStockForOrder, getOrderItems, markOrderStatus, setOrderGatewayReference } from '@/lib/db';
import { orderToEmailData, sendOrderConfirmation } from '@/lib/email';

const STAGING_IPS = ['43.198.4.7'];
const PRODUCTION_IPS = ['18.166.179.109', '18.166.252.124'];
const ALLOWED_IPS = new Set([
  ...(process.env.EPAYGAMES_ENV === 'production' ? PRODUCTION_IPS : STAGING_IPS),
  ...(process.env.EPAYGAMES_WEBHOOK_ALLOWED_IPS?.split(',').map((ip) => ip.trim()).filter(Boolean) ?? []),
]);

function getClientIp(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return request.headers.get('x-real-ip') || forwarded || '';
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const enforceIpWhitelist =
    process.env.EPAYGAMES_ENFORCE_IP_WHITELIST === 'true' ||
    process.env.EPAYGAMES_ENV === 'production';

  if (enforceIpWhitelist && (!clientIp || !ALLOWED_IPS.has(clientIp))) {
    return NextResponse.json({ error: 'Webhook source IP is not allowed.' }, { status: 403 });
  }

  const payload = await request.json().catch(() => null);
  const data = payload?.data;
  const referenceNo = typeof data?.reference_no === 'string' ? data.reference_no : '';
  const amount = data?.amount;
  const signature = typeof data?.signature === 'string' ? data.signature : '';
  const status = typeof data?.status === 'string' ? data.status : '';
  const providerReferenceNo = typeof data?.provider_reference_no === 'string' ? data.provider_reference_no : null;

  if (!referenceNo || amount === undefined || !signature) {
    return NextResponse.json({ error: 'Invalid webhook payload.' }, { status: 400 });
  }

  if (!verifyEpaygamesSignature(amount, referenceNo, signature)) {
    console.error('Webhook signature mismatch', { referenceNo, amount });
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }

  if (!['pending', 'completed', 'cancelled'].includes(status)) {
    return NextResponse.json({ error: 'Invalid transaction status.' }, { status: 400 });
  }

  try {
    if (status === 'completed') {
      // Idempotent: if already completed, do not re-email or re-decrement stock.
      const { order, alreadyProcessed } = await markOrderStatus(referenceNo, 'completed');
      if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
      if (alreadyProcessed) {
        return NextResponse.json({ ok: true, referenceNo, status, replay: true });
      }

      // Record the gateway's own reference if provided.
      if (providerReferenceNo) {
        await setOrderGatewayReference(referenceNo, providerReferenceNo);
      }

      const stockResult = await decrementStockForOrder(order.id);
      if (!stockResult.ok) {
        console.error('Stock decrement failed', { referenceNo, reason: stockResult.reason });
        // Do not fail the webhook — payment is confirmed; flag for manual review.
      }

      const items = await getOrderItems(order.id);
      sendOrderConfirmation(orderToEmailData(order, items)).catch((err) =>
        console.error('Failed to send order confirmation email:', err),
      );

      return NextResponse.json({ ok: true, referenceNo, status });
    }

    if (status === 'cancelled') {
      await markOrderStatus(referenceNo, 'cancelled');
      return NextResponse.json({ ok: true, referenceNo, status });
    }

    return NextResponse.json({ ok: true, referenceNo, status });
  } catch (error) {
    console.error('Webhook processing error', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Webhook processing failed.' },
      { status: 500 },
    );
  }
}
