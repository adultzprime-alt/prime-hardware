'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const payload = await res.json();
      if (!res.ok) throw new Error(payload.error || 'Login failed.');
      router.replace('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-sm px-4 py-16">
      <div className="rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-black">Admin login</h1>
        <p className="mt-1 text-sm text-slate-600">Sign in to manage orders and stock.</p>
        <form onSubmit={submit} className="mt-5 space-y-3">
          <label className="grid gap-1 text-sm font-bold">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border px-4 py-3 font-normal"
              autoFocus
            />
          </label>
          {error ? <p className="text-sm font-bold text-red-600">{error}</p> : null}
          <button disabled={loading} className="w-full rounded-xl bg-slate-900 py-3 font-black text-white disabled:bg-slate-300">
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
