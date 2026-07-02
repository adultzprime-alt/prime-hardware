'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

const NEXT: Record<string, { label: string; value: string; className: string }[]> = {
  pending: [
    { label: 'Mark completed', value: 'completed', className: 'bg-green-600 hover:bg-green-700' },
    { label: 'Cancel', value: 'cancelled', className: 'bg-red-600 hover:bg-red-700' },
  ],
  completed: [{ label: 'Refund', value: 'refunded', className: 'bg-slate-700 hover:bg-slate-800' }],
  cancelled: [{ label: 'Re-open (pending)', value: 'pending', className: 'bg-amber-600 hover:bg-amber-700' }],
  refunded: [{ label: 'Re-open (pending)', value: 'pending', className: 'bg-amber-600 hover:bg-amber-700' }],
};

export function StatusActions({ referenceNo, status }: { referenceNo: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  const actions = NEXT[status] ?? [];

  const transition = async (next: string) => {
    setError('');
    setBusy(next);
    try {
      const res = await fetch(`/api/admin/orders/${referenceNo}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Unable to update status.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update status.');
    } finally {
      setBusy(null);
    }
  };

  if (!actions.length) return <p className="mt-3 text-xs text-slate-500">No further transitions.</p>;

  return (
    <div className="mt-3 space-y-2">
      {actions.map((a) => (
        <button
          key={a.value}
          disabled={busy !== null}
          onClick={() => transition(a.value)}
          className={`w-full rounded-xl px-4 py-2.5 text-sm font-black text-white disabled:opacity-50 ${a.className}`}
        >
          {busy === a.value ? 'Updating…' : a.label}
        </button>
      ))}
      {error ? <p className="text-xs font-bold text-red-600">{error}</p> : null}
      <p className="text-xs text-slate-500">Completing an order decrements stock (idempotent).</p>
    </div>
  );
}
