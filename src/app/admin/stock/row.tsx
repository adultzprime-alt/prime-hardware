'use client';

import { useState } from 'react';
import { formatMoney, type VariantWithProduct } from '@/lib/db';

export function StockRow({ variant }: { variant: VariantWithProduct }) {
  const [stock, setStock] = useState(variant.stock);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [error, setError] = useState('');

  const save = async () => {
    setStatus('saving');
    setError('');
    try {
      const res = await fetch('/api/admin/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ variantId: variant.id, stock, reason: 'admin_adjustment' }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Unable to update stock.');
      setStatus('saved');
      setTimeout(() => setStatus('idle'), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update stock.');
      setStatus('error');
    }
  };

  return (
    <tr className="border-t">
      <td className="px-4 py-3">
        <div className="font-bold text-slate-900">{variant.product?.name ?? '—'}</div>
        <div className="text-xs text-slate-500">{variant.product?.brand}</div>
      </td>
      <td className="px-4 py-3 font-mono text-xs">{variant.sku}</td>
      <td className="px-4 py-3 text-slate-600">{variant.label || '—'}</td>
      <td className="px-4 py-3">{formatMoney(Number(variant.price))}</td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => { setStock(Number(e.target.value)); setStatus('idle'); }}
            className="w-20 rounded-lg border px-2 py-1.5 text-sm"
          />
          <button
            onClick={save}
            disabled={status === 'saving' || stock === variant.stock}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-black text-white disabled:bg-slate-300"
          >
            {status === 'saving' ? 'Saving…' : status === 'saved' ? 'Saved ✓' : 'Save'}
          </button>
        </div>
        {error ? <p className="mt-1 text-xs font-bold text-red-600">{error}</p> : null}
      </td>
    </tr>
  );
}
