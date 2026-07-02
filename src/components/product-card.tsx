'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Product } from '@/lib/db';
import { formatCardPrice } from '@/lib/db';
import { useCart } from '@/lib/cart';

function defaultVariant(product: Product) {
  const variants = product.variants ?? [];
  return variants.find((v) => v.is_default) ?? variants[0];
}

function minPrice(product: Product) {
  const variants = product.variants ?? [];
  if (!variants.length) return 0;
  return Math.min(...variants.map((v) => v.price));
}

function maxCompareAt(product: Product) {
  const variants = product.variants ?? [];
  const compare = variants.map((v) => v.compare_at).filter(Boolean) as number[];
  if (!compare.length) return null;
  return Math.max(...compare);
}

export function ProductCard({ product, compact = true }: { product: Product; compact?: boolean }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const price = minPrice(product);
  const compareAt = maxCompareAt(product);
  const discount = compareAt ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
  const variant = defaultVariant(product);
  const outOfStock = variant ? variant.stock <= 0 : true;

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1200);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const handleAdd = () => {
    if (!variant) return;
    addItem(
      { id: product.id, slug: product.slug, name: product.name, image: product.image_path ?? '', variant: { id: variant.id, label: variant.label, price: Number(variant.price), weightGrams: variant.weight_grams } },
    );
    setJustAdded(true);
  };

  return (
    <article className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/product/${product.slug}`} className="relative block bg-white p-3">
        {discount ? <span className="absolute left-2 top-2 z-10 rounded bg-amber-500 px-2 py-1 text-[11px] font-black text-white">{discount}% OFF</span> : null}
        {product.is_bulk ? <span className="absolute right-2 top-2 z-10 rounded bg-slate-800 px-2 py-1 text-[10px] font-black text-white">BULK</span> : null}
        <div className="grid aspect-square place-items-center rounded-lg bg-white">
          <img src={product.image_path ?? ''} alt={product.name} className="h-full w-full object-contain transition group-hover:scale-105" loading="lazy" />
        </div>
      </Link>
      <div className={`space-y-2 ${compact ? 'p-3 pt-0' : 'p-4 pt-0'}`}>
        <p className="text-[11px] font-black uppercase tracking-wide text-slate-500">{product.brand}</p>
        <Link href={`/product/${product.slug}`} className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-5 text-slate-900 hover:text-amber-600">{product.name}</Link>
        <div className="flex items-end gap-2">
          <span className="text-xl font-black text-slate-900">{formatCardPrice(price)}</span>
          {compareAt ? <span className="text-xs text-slate-400 line-through">{formatCardPrice(compareAt)}</span> : null}
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>⭐ {Number(product.rating).toFixed(1)}</span>
          <span>{product.sold.toLocaleString('en-PH')} sold</span>
        </div>
        <div className="grid grid-cols-[1fr_auto] gap-2 pt-1">
          <button onClick={handleAdd} disabled={outOfStock} className={`rounded-lg px-3 py-2 text-xs font-black text-white transition disabled:bg-slate-300 ${justAdded ? 'bg-green-600' : outOfStock ? 'bg-slate-300' : 'bg-amber-500 hover:bg-amber-600'}`}>{outOfStock ? 'Sold out' : justAdded ? 'Added ✓' : 'Add to Cart'}</button>
          <Link href={`/product/${product.slug}`} className="rounded-lg border px-3 py-2 text-xs font-black text-slate-700 hover:border-slate-800 hover:text-slate-900">Details</Link>
        </div>
      </div>
    </article>
  );
}

export function SectionHeader({ eyebrow, title, href }: { eyebrow?: string; title: string; href?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow ? <p className="text-xs font-black uppercase tracking-[0.2em] text-amber-600">{eyebrow}</p> : null}
        <h2 className="text-2xl font-black tracking-tight text-slate-950 md:text-3xl">{title}</h2>
      </div>
      {href ? <Link href={href} className="text-sm font-black text-slate-800 hover:text-amber-600">View all →</Link> : null}
    </div>
  );
}
