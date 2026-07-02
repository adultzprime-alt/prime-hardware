import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdminAuthedServer, adminIsConfigured } from '@/lib/admin-auth';
import { formatMoney, listOrders } from '@/lib/db';
import { LogoutButton } from './logout-button';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  if (!adminIsConfigured()) {
    return <NotConfigured />;
  }
  if (!(await isAdminAuthedServer())) {
    redirect('/admin/login');
  }

  const params = await searchParams;
  const status = params.status ?? 'all';
  let orders: Awaited<ReturnType<typeof listOrders>> = [];
  try {
    orders = await listOrders({ status });
  } catch {
    orders = [];
  }

  const statuses = ['all', 'pending', 'completed', 'cancelled', 'refunded'];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black">Orders</h1>
          <p className="text-sm text-slate-600">{orders.length} shown · sorted newest first</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/stock" className="rounded-xl border px-4 py-2 text-sm font-black text-slate-800 hover:bg-slate-50">Stock</Link>
          <LogoutButton />
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {statuses.map((s) => (
          <Link
            key={s}
            href={`/admin?status=${s}`}
            className={`rounded-xl px-4 py-2 text-sm font-black capitalize ${s === status ? 'bg-slate-900 text-white' : 'border bg-white text-slate-700 hover:bg-slate-50'}`}
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-black uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No orders.</td></tr>
            ) : orders.map((o) => (
              <tr key={o.id} className="border-t hover:bg-slate-50">
                <td className="px-4 py-3"><Link href={`/admin/orders/${o.reference_no}`} className="font-bold text-slate-900 hover:text-amber-600">{o.reference_no}</Link></td>
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-800">{o.customer_name}</div>
                  <div className="text-xs text-slate-500">{o.customer_email}</div>
                </td>
                <td className="px-4 py-3 font-bold">{formatMoney(Number(o.total))}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3 text-slate-600">{new Date(o.created_at).toLocaleString('en-PH')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cls = {
    pending: 'bg-amber-100 text-amber-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-700',
    refunded: 'bg-slate-200 text-slate-700',
  }[status] ?? 'bg-slate-100 text-slate-700';
  return <span className={`rounded px-2 py-1 text-xs font-black capitalize ${cls}`}>{status}</span>;
}

function NotConfigured() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-2xl border bg-amber-50 p-6 text-amber-900">
        <h1 className="text-2xl font-black">Admin not configured</h1>
        <p className="mt-2 text-sm">Set <code className="rounded bg-white px-1.5 py-0.5">ADMIN_PASSWORD</code> (and optionally <code className="rounded bg-white px-1.5 py-0.5">ADMIN_SESSION_SECRET</code>) in your environment to enable the admin.</p>
      </div>
    </main>
  );
}
