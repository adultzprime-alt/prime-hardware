import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdminAuthedServer, adminIsConfigured } from '@/lib/admin-auth';
import { listProductVariants } from '@/lib/db';
import { LogoutButton } from '../logout-button';
import { StockRow } from './row';

export const dynamic = 'force-dynamic';

export default async function AdminStockPage() {
  if (!adminIsConfigured()) redirect('/');
  if (!(await isAdminAuthedServer())) redirect('/admin/login');

  let variants: Awaited<ReturnType<typeof listProductVariants>> = [];
  try {
    variants = await listProductVariants();
  } catch {
    variants = [];
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin" className="text-sm font-bold text-slate-500">← Orders</Link>
          <h1 className="mt-1 text-3xl font-black">Stock</h1>
          <p className="text-sm text-slate-600">{variants.length} variants</p>
        </div>
        <LogoutButton />
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-black uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Variant</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3 w-40">Stock</th>
            </tr>
          </thead>
          <tbody>
            {variants.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">No variants.</td></tr>
            ) : variants.map((v) => (
              <StockRow key={v.id} variant={v} />
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
