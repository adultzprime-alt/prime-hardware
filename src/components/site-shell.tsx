import Link from 'next/link';
import { getCategories } from '@/lib/db';
import { CartProvider } from '@/lib/cart';
import { StoreChrome, Footer } from './store-chrome';

export async function SiteShell({ children }: { children: React.ReactNode }) {
  let categories: { slug: string; name: string }[] = [];
  try {
    categories = (await getCategories()).map((c) => ({ slug: c.slug, name: c.name }));
  } catch {
    categories = [];
  }

  return (
    <CartProvider>
      <StoreChrome categories={categories}>{children}</StoreChrome>
      <Footer />
    </CartProvider>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Prime Hardware home">
      <span className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-2xl bg-slate-900 shadow-xl shadow-amber-900/20 ring-1 ring-white/10">
        <svg viewBox="0 0 64 64" className="relative h-9 w-9" aria-hidden="true">
          <path d="M14 50V20l18-10 18 10v30" fill="none" stroke="#f59e0b" strokeWidth="4" strokeLinejoin="round" />
          <path d="M26 50V34h12v16" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinejoin="round" />
          <path d="M10 50h44" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="block text-2xl font-black tracking-tight text-white">Prime Hardware</span>
        <span className="mt-1 block text-[11px] font-black uppercase tracking-[0.28em] text-amber-300">Hardware Essentials</span>
      </span>
    </Link>
  );
}
