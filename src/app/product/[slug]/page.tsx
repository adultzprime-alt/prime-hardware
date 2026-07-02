import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductCard, SectionHeader } from '@/components/product-card';
import { ProductActions } from './actions';
import { formatCardPrice, formatMoney, getProductBySlug, getProducts } from '@/lib/db';

export const revalidate = 60;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  try {
    const all = await getProducts();
    return all.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product not found' };
  return {
    title: `${product.name} — Prime Hardware`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const defaultVariant = product.variants?.find((v) => v.is_default) ?? product.variants?.[0];
  const compareAt = defaultVariant?.compare_at ?? null;
  const savings = compareAt ? Number(compareAt) - Number(defaultVariant!.price) : 0;

  let related: Awaited<ReturnType<typeof getProducts>> = [];
  try {
    related = (await getProducts({ category: product.category?.slug })).filter((p) => p.id !== product.id).slice(0, 6);
  } catch {
    related = [];
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-4 text-sm font-bold text-slate-500">
        <Link href="/catalog" className="text-slate-800">Catalog</Link> / {product.category?.name}
      </div>
      <section className="grid gap-6 rounded-2xl border bg-white p-4 shadow-sm lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl bg-white p-4">
          <div className="grid aspect-square place-items-center rounded-2xl border bg-white p-5">
            <img src={product.image_path ?? ''} alt={product.name} className="max-h-full max-w-full object-contain" />
          </div>
        </div>
        <div className="p-2 lg:p-5">
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="rounded bg-slate-100 px-3 py-1 text-xs font-black text-slate-700">{product.brand}</span>
            {product.badge ? <span className="rounded bg-amber-500 px-3 py-1 text-xs font-black text-white">{product.badge}</span> : null}
            <span className="rounded bg-slate-100 px-3 py-1 text-xs font-black text-slate-700">{defaultVariant && defaultVariant.stock > 0 ? 'In Stock' : 'Sold out'}</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-950 md:text-4xl">{product.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm font-bold text-slate-500">
            <span>⭐ {Number(product.rating).toFixed(1)} rating</span>
            <span>{product.sold.toLocaleString('en-PH')} sold</span>
            <span>{product.category?.name}</span>
          </div>
          <div className="mt-5 rounded-2xl bg-amber-50 p-5">
            <div className="flex items-end gap-3">
              <span className="text-4xl font-black text-slate-950">{formatCardPrice(Number(defaultVariant?.price ?? 0))}</span>
              {compareAt ? <span className="text-lg text-slate-400 line-through">{formatCardPrice(Number(compareAt))}</span> : null}
            </div>
            {savings > 0 ? <p className="mt-1 text-sm font-black text-amber-700">Save {formatMoney(savings)} today</p> : null}
          </div>

          <ProductActions product={product} />

          {product.is_bulk ? (
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="font-black text-slate-800">Request Bulk Quote</p>
              <p className="mt-1 text-sm text-slate-700">Bulk orders: minimum {product.moq} pcs/sets. Final availability and pricing will be confirmed by Prime Hardware.</p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black">Product details</h2>
          <p className="mt-3 text-slate-700">{product.description}</p>
          <ul className="mt-4 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
            <li className="rounded-lg bg-slate-50 p-3">SKU: <strong>{defaultVariant?.sku ?? '—'}</strong></li>
            <li className="rounded-lg bg-slate-50 p-3">Weight: <strong>{defaultVariant?.weight_grams ?? 0} g</strong></li>
            <li className="rounded-lg bg-slate-50 p-3">Brand: <strong>{product.brand}</strong></li>
            <li className="rounded-lg bg-slate-50 p-3">Category: <strong>{product.category?.name ?? '—'}</strong></li>
          </ul>
        </div>
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black">Buying this</h2>
          <p className="mt-3 text-sm text-slate-700">Choose a variant, set quantity, then check out securely via Epaygames. Delivery is calculated by weight and destination at checkout.</p>
          <p className="mt-3 text-sm text-slate-700">Need several? Bulk packs qualify for a quote — see the Bulk Orders page.</p>
        </div>
      </section>

      {related.length ? (
        <section className="mt-10">
          <SectionHeader title="Related products" href="/catalog" />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
        </section>
      ) : null}
    </main>
  );
}
