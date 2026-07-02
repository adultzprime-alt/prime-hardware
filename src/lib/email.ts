import { Resend } from 'resend';
import type { Order, OrderItem } from './db';

function getResend(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  return new Resend(apiKey);
}

export type OrderEmailData = {
  orderReference: string;
  customerName: string;
  customerEmail: string;
  items: { name: string; variantLabel?: string; quantity: number; unitPrice: number }[];
  subtotal: number;
  serviceFee: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  shippingAddress: Order['shipping_address'];
};

export async function sendOrderConfirmation(data: OrderEmailData) {
  const resend = getResend();
  if (!resend) {
    console.warn('RESEND_API_KEY not configured — skipping email');
    return null;
  }

  const from = process.env.RESEND_FROM_EMAIL ?? 'orders@primehardware.store';
  const to = data.customerEmail;

  const itemsHtml = data.items
    .map(
      (item) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee">${escapeHtml(item.name)}${item.variantLabel ? ` <span style="color:#666">(${escapeHtml(item.variantLabel)})</span>` : ''} × ${item.quantity}</td><td style="padding:8px 0;border-bottom:1px solid #eee;text-align:right">₱${item.unitPrice.toFixed(2)}</td></tr>`,
    )
    .join('');

  const address = [
    data.shippingAddress.street,
    data.shippingAddress.barangay,
    data.shippingAddress.city,
    data.shippingAddress.province,
    data.shippingAddress.postal_code,
  ]
    .filter(Boolean)
    .join(', ');

  return resend.emails.send({
    from,
    to,
    subject: `Order Confirmed — ${data.orderReference}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <h1 style="color:#1f2937">Prime Hardware</h1>
        <h2>Order Confirmed</h2>
        <p>Thank you, ${escapeHtml(data.customerName)}!</p>
        <p>Your order <strong>${escapeHtml(data.orderReference)}</strong> has been confirmed.</p>
        <p><strong>Payment method:</strong> ${escapeHtml(data.paymentMethod)}</p>
        <h3>Order summary</h3>
        <table style="width:100%;border-collapse:collapse">
          ${itemsHtml}
          <tr><td style="padding:8px 0"><strong>Subtotal</strong></td><td style="text-align:right"><strong>₱${data.subtotal.toFixed(2)}</strong></td></tr>
          <tr><td style="padding:8px 0">Shipping</td><td style="text-align:right">${data.shippingFee > 0 ? `₱${data.shippingFee.toFixed(2)}` : '<strong style="color:#15803d">FREE</strong>'}</td></tr>
          ${data.serviceFee > 0 ? `<tr><td style="padding:8px 0">Gateway fee</td><td style="text-align:right">₱${data.serviceFee.toFixed(2)}</td></tr>` : ''}
          <tr><td style="padding:8px 0;font-size:18px"><strong>Total</strong></td><td style="text-align:right;font-size:18px"><strong>₱${data.total.toFixed(2)}</strong></td></tr>
        </table>
        ${address ? `<h3>Delivery address</h3><p>${escapeHtml(address)}</p>` : ''}
        <p style="color:#666;font-size:12px;margin-top:24px">
          Prime Hardware — Hardware Essentials Store<br>
          Questions? Reply to this email.
        </p>
      </div>
    `,
  });
}

export async function sendOrderReceipt(data: OrderEmailData) {
  return sendOrderConfirmation(data);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Convenience: build email data straight from a fetched order + items.
export function orderToEmailData(order: Order, items: OrderItem[]): OrderEmailData {
  return {
    orderReference: order.reference_no,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    items: items.map((i) => ({ name: i.name, variantLabel: i.variant_label, quantity: i.quantity, unitPrice: Number(i.unit_price) })),
    subtotal: Number(order.subtotal),
    serviceFee: Number(order.service_fee),
    shippingFee: Number(order.shipping_fee),
    total: Number(order.total),
    paymentMethod: order.payment_channel,
    shippingAddress: order.shipping_address,
  };
}
