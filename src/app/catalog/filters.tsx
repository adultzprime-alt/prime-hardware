'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CatalogFilters({
  categories,
  category,
  query,
  sort,
}: {
  categories: { slug: string; name: string }[];
  category: string;
  query: string;
  sort: string;
}) {
  const router = useRouter();
  const [text, setText] = useState(query);

  const push = (next: { category?: string; q?: string; sort?: string }) => {
    const params = new URLSearchParams();
    const nextCategory = next.category ?? category;
    const nextQ = next.q ?? query;
    const nextSort = next.sort ?? sort;
    if (nextCategory && nextCategory !== 'All') params.set('category', nextCategory);
    if (nextQ) params.set('q', nextQ);
    if (nextSort && nextSort !== 'Popular') params.set('sort', nextSort);
    const qs = params.toString();
    router.replace(qs ? `/catalog?${qs}` : '/catalog', { scroll: false });
  };

  return (
    <div className="mb-5 grid gap-3 rounded-2xl border bg-white p-4 shadow-sm lg:grid-cols-[1fr_220px_220px]">
      <form
        className="flex"
        onSubmit={(e) => {
          e.preventDefault();
          push({ q: text });
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search brand, product, specs..."
          className="min-w-0 flex-1 rounded-l-xl border px-4 py-3 text-sm outline-none focus:border-slate-800"
        />
        <button type="submit" className="rounded-r-xl bg-slate-900 px-5 text-sm font-black text-white">Search</button>
      </form>
      <select value={category} onChange={(e) => push({ category: e.target.value })} className="rounded-xl border bg-white px-4 py-3 text-sm font-bold outline-none focus:border-slate-800">
        <option value="All">All categories</option>
        {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select>
      <select value={sort} onChange={(e) => push({ sort: e.target.value })} className="rounded-xl border bg-white px-4 py-3 text-sm font-bold outline-none focus:border-slate-800">
        {['Popular', 'Latest', 'Price: Low to High', 'Price: High to Low', 'Biggest Discount'].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );
}
