import Link from 'next/link';
import { Countdown } from '@/components/countdown';
import { ProductCard, SectionHeader } from '@/components/product-card';
import { getCategories, getProducts } from '@/lib/db';

export const revalidate = 60;

const promos = [
  { title: 'Hardware Mega Deals', copy: 'Faucets, chargers, and fixtures at budget prices.', cta: 'Shop deals', href: '/catalog?category=deals', className: 'md:col-span-2 md:row-span-2 bg-gradient-to-br from-slate-800 to-slate-600', image: 'https://images.unsplash.com/photo-1583845112203-29329902332e?w=600' },
  { title: 'Flash Deals Today', copy: 'Daily-reset countdown. Grab hardware picks before the timer ends.', cta: 'View flash deals', href: '#flash-deals', className: 'bg-gradient-to-br from-amber-500 to-amber-700', image: 'https://picsum.photos/id/700/600/400' },
  { title: 'Under ₱199 Finds', copy: 'Small DIY essentials, big savings.', cta: 'Shop under ₱199', href: '#under-199', className: 'bg-gradient-to-br from-cyan-600 to-slate-700', image: 'https://picsum.photos/id/800/600/400' },
  { title: 'Bulk packs for resellers', copy: 'Cords, hinges, and classroom/office packs.', cta: 'Shop bulk', href: '/bulk-orders', className: 'md:col-span-2 bg-gradient-to-br from-slate-950 to-slate-700', image: 'https://picsum.photos/id/900/600/400' },
];

export default async function Home() {
  let products: Awaited<ReturnType<typeof getProducts>> = [];
  let categories: { slug: string; name: string }[] = [];
  try {
    [products, categories] = await Promise.all([getProducts(), getCategories()]);
  } catch {
    products = [];
  }

  const featured = products.slice(0, 12);
  const flashDeals = products.filter((p) => p.badge).slice(0, 10);
  const bulkPacks = products.filter((p) => p.is_bulk).slice(0, 10);
  const twentyBelow = products.filter((p) => minProductPrice(p) <= 20).slice(0, 12);
  const newArrivals = products.slice(0, 12);

  return (
    <main>
      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-6 lg:grid-cols-[250px_1fr]">
        <aside className="hidden rounded-2xl border bg-white p-4 shadow-sm lg:block">
          <h2 className="mb-3 text-sm font-black uppercase tracking-wide text-slate-900">All Categories</h2>
          <div className="grid gap-1">
            {categories.map((c) => <Link key={c.slug} href={`/catalog?category=${encodeURIComponent(c.slug)}`} className="rounded-lg px-3 py-2 text-sm font-bold text-slate-700 hover:bg-amber-50 hover:text-amber-700">{c.name}</Link>)}
          </div>
          <div className="mt-5 rounded-xl bg-amber-50 p-4 text-sm">
            <p className="font-black text-amber-700">Bulk-friendly packs</p>
            <p className="mt-1 text-slate-600">Cords, hinges, and packs for stores and contractors.</p>
          </div>
        </aside>

        <div className="grid gap-4 md:grid-cols-4 md:grid-rows-2">
          {promos.map((promo) => (
            <Link key={promo.title} href={promo.href} className={`relative min-h-[190px] overflow-hidden rounded-2xl p-6 text-white shadow-lg ${promo.className}`}>
              <img src={promo.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-screen" />
              <div className="relative z-10 flex h-full flex-col justify-between">
                <div>
                  <p className="mb-2 inline-flex rounded-full bg-white/20 px-3 py-1 text-xs font-black uppercase">Prime deals</p>
                  <h1 className="max-w-md text-3xl font-black tracking-tight md:text-5xl">{promo.title}</h1>
                  <p className="mt-2 max-w-sm text-sm font-semibold text-white/90">{promo.copy}</p>
                </div>
                <span className="mt-4 inline-flex w-fit rounded-xl bg-white px-4 py-2 text-sm font-black text-slate-950">{promo.cta} →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-3">
        <div className="grid gap-3 rounded-2xl border bg-white p-4 text-sm font-bold text-slate-700 shadow-sm md:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-4"><span className="text-slate-800">✓ DIY-fix friendly</span><p className="mt-1 text-xs font-medium text-slate-500">Simple parts you can install yourself — faucets, knobs, cords.</p></div>
          <div className="rounded-xl bg-amber-50 p-4"><span className="text-amber-700">✓ Budget-friendly pricing</span><p className="mt-1 text-xs font-medium text-slate-500">Everyday hardware, under-₱199 finds, and bulk packs.</p></div>
          <div className="rounded-xl bg-slate-50 p-4"><span className="text-slate-800">✓ Bulk order support</span><p className="mt-1 text-xs font-medium text-slate-500">Packs and quotes for stores, contractors, and offices.</p></div>
          <div className="rounded-xl bg-amber-50 p-4"><span className="text-amber-700">✓ Secure checkout</span><p className="mt-1 text-xs font-medium text-slate-500">Pay securely via Epaygames (GCash, Maya, Bayad).</p></div>
        </div>
      </section>

      <section id="flash-deals" className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl bg-slate-950 p-5 text-white md:flex-row md:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-400">Flash Deals Today</p>
            <h2 className="text-3xl font-black">Hardware sale ends in</h2>
          </div>
          <div className="rounded-xl bg-amber-500 px-5 py-3"><Countdown /></div>
        </div>
        {flashDeals.length ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">{flashDeals.slice(0, 10).map((product) => <ProductCard key={product.id} product={product} />)}</div>
        ) : <EmptyState />}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <SectionHeader eyebrow="Popular picks" title="Best Sellers Shoppers Love" href="/catalog" />
        {featured.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState />}
      </section>

      <section id="under-199" className="mx-auto max-w-7xl px-4 py-8">
        <SectionHeader eyebrow="Small budget, useful picks" title="Under ₱199 Finds" href="/catalog" />
        {products.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{products.filter((p) => minProductPrice(p) < 199).slice(0, 12).map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState />}
      </section>

      <section id="twenty-below" className="mx-auto max-w-7xl px-4 py-8">
        <SectionHeader eyebrow="Counter essentials" title="₱20 and Below Add-ons" href="/catalog?sort=Price%3A%20Low%20to%20High" />
        {twentyBelow.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{twentyBelow.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState />}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <SectionHeader eyebrow="For stores and contractors" title="Bulk-Friendly Packs" href="/bulk-orders" />
        {bulkPacks.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">{bulkPacks.slice(0, 10).map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState />}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8">
        <SectionHeader eyebrow="Fresh stock" title="New Arrivals and Popular Picks" href="/catalog" />
        {newArrivals.length ? <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">{newArrivals.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState />}
      </section>
    </main>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border bg-white p-8 text-center text-slate-500">
      No products loaded. Run the Supabase migration + seed, and set <code className="rounded bg-slate-100 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code> / <code className="rounded bg-slate-100 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
    </div>
  );
}

function minProductPrice(product: Awaited<ReturnType<typeof getProducts>>[number]) {
  const prices = product.variants?.map((v) => v.price) ?? [];
  return prices.length ? Math.min(...prices) : 0;
}
