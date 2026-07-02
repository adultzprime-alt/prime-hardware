import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import { getProducts } from '@/lib/db';

export const revalidate = 60;

export default async function BulkOrdersPage() {
  let bulk: Awaited<ReturnType<typeof getProducts>> = [];
  try {
    bulk = (await getProducts()).filter((p) => p.is_bulk);
  } catch {
    bulk = [];
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-black">Bulk orders</h1>
      <p className="mt-2 text-slate-600">Packs and quotes for stores, contractors, and offices. Bulk items show a minimum order quantity (MOQ).</p>
      <div className="mt-6 rounded-2xl border bg-amber-50 p-5 text-sm text-amber-900">
        Need a custom quote? <Link href="/contact" className="font-black underline">Contact us</Link> with your list and quantities.
      </div>
      {bulk.length ? (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">{bulk.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="mt-6 rounded-2xl border bg-white p-8 text-center text-slate-500">No bulk products yet.</div>
      )}
    </main>
  );
}
