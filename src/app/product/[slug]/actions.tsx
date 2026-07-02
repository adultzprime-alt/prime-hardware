'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/lib/cart';
import { formatCardPrice, formatMoney, type Product } from '@/lib/db';

export function ProductActions({ product }: { product: Product }) {
  const { addItem } = useCart();
  const variants = product.variants ?? [];
  const defaultVariant = variants.find((v) => v.is_default) ?? variants[0];
  const [variantId, setVariantId] = useState(defaultVariant?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selected = variants.find((v) => v.id === variantId) ?? defaultVariant;
  const outOfStock = !selected || selected.stock <= 0;
  const maxQty = selected?.stock ?? 0;
  const tooMany = quantity > maxQty;

  const handleAdd = () => {
    if (!selected || outOfStock) return;
    addItem({
      id: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image_path ?? '',
      variant: { id: selected.id, label: selected.label, price: Number(selected.price), weightGrams: selected.weight_grams },
    }, quantity);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <>
      {variants.length > 1 ? (
        <div className="mt-5">
          <p className="mb-2 text-sm font-black text-slate-700">Variant</p>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setVariantId(v.id)}
                className={`rounded-lg border px-4 py-2 text-sm font-bold ${v.id === variantId ? 'border-amber-500 bg-amber-50 text-amber-700' : 'text-slate-700'}`}
              >
                {v.label || v.sku}
                <span className="ml-2 text-xs text-slate-500">{formatCardPrice(Number(v.price))}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-3 text-sm text-slate-600">
        {selected ? (
          tooMany ? <span className="font-bold text-red-600">Only {maxQty} in stock.</span>
          : <span>{maxQty} in stock</span>
        ) : null}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <span className="text-sm font-black">Quantity</span>
        <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="h-9 w-9 rounded-lg border font-black">-</button>
        <span className="w-8 text-center font-black">{quantity}</span>
        <button onClick={() => setQuantity(quantity + 1)} className="h-9 w-9 rounded-lg border font-black">+</button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          onClick={handleAdd}
          disabled={outOfStock || tooMany}
          className={`rounded-xl px-6 py-4 font-black text-white shadow-lg transition disabled:bg-slate-300 ${justAdded ? 'bg-green-600 shadow-green-200' : 'bg-amber-500 shadow-amber-200 hover:bg-amber-600'}`}
        >
          {outOfStock ? 'Sold out' : justAdded ? 'Added to Cart ✓' : 'Add to Cart'}
        </button>
        {product.is_bulk ? (
          <Link href="/bulk-orders" className="rounded-xl border border-slate-800 px-6 py-4 text-center font-black text-slate-800 hover:bg-slate-50">Request Bulk Quote</Link>
        ) : (
          <Link href="/cart" className="rounded-xl border px-6 py-4 text-center font-black text-slate-700 hover:bg-slate-50">Go to Cart</Link>
        )}
      </div>

      {selected ? (
        <p className="mt-3 text-sm font-bold text-slate-700">
          {selected.label ? `${selected.label} — ` : ''}{formatMoney(Number(selected.price) * quantity)}
        </p>
      ) : null}
    </>
  );
}
