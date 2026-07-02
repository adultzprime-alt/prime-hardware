import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdminAuthedServer, adminIsConfigured } from '@/lib/admin-auth';
import { formatMoney, getOrder } from '@/lib/db';
import { LogoutButton } from '../../logout-button';
import { StatusActions } from './actions';

export const dynamic = 'force-dynamic';

type Params = Promise<{ ref: string }>;

export default async function AdminOrderDetailPage({ params }: { params: Params }) {
  if (!adminIsConfigured()) redirect('/');
  if (!(await isAdminAuthedServer())) redirect('/admin/login');

  const { ref } = await params;
  let order: Awaited<ReturnType<typeof getOrder>> = { order: null, items: [] };
  try {
    order = await getOrder(ref);
  } catch {
    order = { order: null, items: [] };
  }

  if (!order.order) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16">
        <div className="rounded-2xl border bg-white p-8 text-center">
          <h1 className="text-2xl font-black">Order not found</h1>
          <Link href="/admin" className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-3 font-black text-white">Back to orders</Link>
        </div>
      </main>
    );
  }

  const o = order.order;
  const items = order.items;
  const addr = o.shipping_address;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin" className="text-sm font-bold text-slate-500">← All orders</Link>
          <h1 className="mt-1 text-3xl font-black">{o.reference_no}</h1>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_320px]">
        <section className="space-y-4">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-lg font-black">Items</h2>
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-xs font-black uppercase text-slate-500">
                <tr><th className="py-2">Item</th><th className="py-2">Qty</th><th className="py-2 text-right">Unit</th><th className="py-2 text-right">Total</th></tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id} className="border-t">
                    <td className="py-2"><div className="font-bold">{i.name}</div>{i.variant_label ? <div className="text-xs text-slate-500">{i.variant_label}</div> : null}</td>
                    <td className="py-2">{i.quantity}</td>
                    <td className="py-2 text-right">{formatMoney(Number(i.unit_price))}</td>
                    <td className="py-2 text-right font-bold">{formatMoney(Number(i.line_total))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 space-y-1 border-t pt-3 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><strong>{formatMoney(Number(o.subtotal))}</strong></div>
              <div className="flex justify-between text-slate-600"><span>Shipping</span><span>{formatMoney(Number(o.shipping_fee))}</span></div>
              <div className="flex justify-between text-slate-600"><span>Gateway fee</span><span>{formatMoney(Number(o.service_fee))}</span></div>
              <div className="flex justify-between text-base font-black"><span>Total</span><span>{formatMoney(Number(o.total))}</span></div>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-lg font-black">Status</h2>
            <p className="mt-2 text-sm capitalize">Current: <strong>{o.status}</strong></p>
            <p className="mt-1 text-xs text-slate-500">Channel: {o.payment_channel || '—'}</p>
            {o.gateway_reference ? <p className="text-xs text-slate-500">Gateway ref: {o.gateway_reference}</p> : null}
            <StatusActions referenceNo={o.reference_no} status={o.status} />
          </div>
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-lg font-black">Customer</h2>
            <div className="mt-2 space-y-1 text-sm">
              <p className="font-bold">{o.customer_name}</p>
              <p className="text-slate-600">{o.customer_email}</p>
              <p className="text-slate-600">{o.customer_mobile}</p>
            </div>
            {addr ? (
              <div className="mt-3 text-sm text-slate-600">
                <p>{[addr.street, addr.barangay, addr.city, addr.province, addr.postal_code].filter(Boolean).join(', ')}</p>
              </div>
            ) : null}
          </div>
        </aside>
      </div>
    </main>
  );
}
