'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/lib/cart';
import { formatMoney } from '@/lib/db';
import { Logo } from './site-shell';

function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, subtotal, updateQuantity, removeItem, lastAdded, dismissAddedNotice } = useCart();
  const pathname = usePathname();
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    closeDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  useEffect(() => {
    if (!lastAdded) return;
    const timer = window.setTimeout(dismissAddedNotice, 2600);
    return () => window.clearTimeout(timer);
  }, [lastAdded, dismissAddedNotice]);

  return (
    <div className={`fixed inset-0 z-50 ${isDrawerOpen ? '' : 'pointer-events-none'}`}>
      <button className={`absolute inset-0 z-0 bg-black/40 transition-opacity ${isDrawerOpen ? 'opacity-100' : 'opacity-0'}`} onClick={closeDrawer} aria-label="Close cart" />
      <aside className={`absolute right-0 top-0 z-10 h-full w-full max-w-md overflow-y-auto bg-white shadow-2xl transition-transform duration-300 ${isDrawerOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">
          <div>
            <p className="text-xs font-bold uppercase text-amber-600">Cart drawer</p>
            <h2 className="text-xl font-black text-slate-900">Your hardware picks</h2>
          </div>
          <button onClick={closeDrawer} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold">Close</button>
        </div>
        <div className="space-y-4 p-5">
          {items.length === 0 ? <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">Your cart is empty. Add faucets, chargers, or tools to get started.</p> : null}
          {items.map((item) => (
            <div key={item.variantId} className="flex gap-3 rounded-xl border p-3">
              <img src={item.image} alt="" className="h-20 w-20 rounded-lg bg-white object-contain" />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-bold text-slate-900">{item.name}</p>
                {item.variantLabel ? <p className="text-xs text-slate-500">{item.variantLabel}</p> : null}
                <p className="font-black text-amber-600">{formatMoney(item.price)}</p>
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={() => updateQuantity(item.variantId, item.quantity - 1)} className="h-7 w-7 rounded border">-</button>
                  <span className="text-sm font-bold">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.variantId, item.quantity + 1)} className="h-7 w-7 rounded border">+</button>
                  <button onClick={() => removeItem(item.variantId)} className="ml-auto text-xs font-bold text-red-500">Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="sticky bottom-0 border-t bg-white p-5">
          <div className="mb-4 flex items-center justify-between text-lg font-black"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 p-3 text-xs font-bold text-green-800">
            Free shipping campaign applied at checkout.
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Link onClick={closeDrawer} href="/cart" className="rounded-xl border border-slate-800 py-3 text-center font-black text-slate-800 hover:bg-slate-50">View Cart</Link>
            <Link onClick={closeDrawer} href="/checkout" className={`rounded-xl py-3 text-center font-black text-white shadow-lg shadow-amber-200 ${items.length ? 'bg-amber-500 hover:bg-amber-600' : 'pointer-events-none bg-slate-300 shadow-none'}`}>Checkout</Link>
          </div>
        </div>
      </aside>
      {lastAdded ? (
        <div className="pointer-events-auto fixed bottom-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-green-200 bg-white p-4 shadow-2xl shadow-slate-900/20 sm:left-auto sm:right-5 sm:translate-x-0">
          <div className="flex gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-green-100 text-lg font-black text-green-700">✓</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black text-slate-900">Added to cart</p>
              <p className="line-clamp-2 text-sm text-slate-600">{lastAdded.quantity}× {lastAdded.name}</p>
            </div>
            <button onClick={dismissAddedNotice} className="text-sm font-black text-slate-400 hover:text-slate-700" aria-label="Dismiss">×</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function PromoTicker() {
  const items = [
    'Hardware essentials sale now live',
    'Launch free shipping campaign',
    'Bulk orders accepted',
    'Plumbing & electrical picks',
    'Tools under ₱199',
    'DIY-fix friendly picks',
    'Secure online payment via Epaygames',
    'Delivery across the Philippines',
  ];
  const tickerItems = [...items, ...items];
  return (
    <div className="overflow-hidden bg-amber-500 text-white">
      <div className="ticker-track flex w-max items-center py-2 text-xs font-black uppercase tracking-wide sm:text-sm">
        {tickerItems.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center whitespace-nowrap px-8">
            <span className="mr-8 h-1.5 w-1.5 rounded-full bg-white/80" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function CartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path d="M4 5h2l1.6 9.2a2 2 0 0 0 2 1.7h6.8a2 2 0 0 0 1.9-1.4L20 8H8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="20" r="1.5" fill="currentColor" />
      <circle cx="17" cy="20" r="1.5" fill="currentColor" />
    </svg>
  );
}

function SearchBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  return (
    <form
      className="flex flex-1 items-center gap-2 rounded-xl bg-white p-2 shadow-inner"
      onSubmit={(e) => {
        e.preventDefault();
        router.push(query.trim() ? `/catalog?q=${encodeURIComponent(query.trim())}` : '/catalog');
      }}
    >
      <input
        className="min-w-0 flex-1 px-3 py-2 text-sm outline-none"
        placeholder="Search faucets, chargers, cords, doorknobs..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="submit" className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-black text-white">Search</button>
    </form>
  );
}

export function StoreChrome({ categories, children }: { categories: { slug: string; name: string }[]; children: React.ReactNode }) {
  const { count, openDrawer } = useCart();
  return (
    <>
      <PromoTicker />
      <header className="sticky top-0 z-40 bg-slate-900 shadow-xl shadow-black/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center">
          <Logo />
          <Suspense fallback={<div className="flex-1 rounded-xl bg-white p-2" />}>
            <SearchBar />
          </Suspense>
          <button onClick={openDrawer} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-black text-slate-900 shadow transition hover:bg-amber-50 hover:text-amber-600">
            <CartIcon /> Cart ({count})
          </button>
        </div>
        <nav className="border-t border-white/10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950">
          <div className="mx-auto max-w-7xl px-4 py-3">
            <div className="nav-scroll flex gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-white/5 p-1.5 text-sm font-black text-white shadow-inner backdrop-blur">
              <Link href="/catalog" className="whitespace-nowrap rounded-xl px-4 py-2.5 transition hover:bg-white hover:text-slate-900">All Products</Link>
              {categories.map((c) => <Link href={`/catalog?category=${encodeURIComponent(c.slug)}`} key={c.slug} className="whitespace-nowrap rounded-xl px-4 py-2.5 transition hover:bg-white hover:text-slate-900">{c.name}</Link>)}
            </div>
          </div>
        </nav>
      </header>
      <CartDrawer />
      <div className="flex-1">{children}</div>
    </>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t bg-slate-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
        <div><Logo /><p className="mt-4 text-sm text-slate-300">Budget-friendly hardware essentials — faucets, bidets, chargers, cords, doorknobs, tools, and bulk packs.</p></div>
        <div><h3 className="font-black">Shop</h3><div className="mt-3 grid gap-2 text-sm text-slate-300"><Link href="/catalog">Catalog</Link><Link href="/catalog?category=deals">Deals</Link><Link href="/bulk-orders">Bulk Orders</Link></div></div>
        <div><h3 className="font-black">Help</h3><div className="mt-3 grid gap-2 text-sm text-slate-300"><Link href="/contact">Contact</Link><Link href="/faq">FAQ</Link><Link href="/about">About</Link></div></div>
        <div><h3 className="font-black">Preview note</h3><p className="mt-3 text-xs leading-5 text-slate-400">Catalog, prices, and stock are sample entries for the scaffold. Wire live Epaygames + Supabase credentials before launch.</p></div>
      </div>
    </footer>
  );
}
