export default function FaqPage() {
  const faqs = [
    { q: 'How do I pay?', a: 'Checkout is handled securely by Epaygames — GCash, Maya, or Bayad over-the-counter.' },
    { q: 'How is delivery calculated?', a: 'Shipping is computed by destination zone and total order weight, then waived to ₱0 while the free shipping campaign is active.' },
    { q: 'Can I order in bulk?', a: 'Yes. Bulk-friendly products have a minimum order quantity and qualify for a quote via the Bulk Orders page.' },
    { q: 'What if a product is out of stock?', a: 'Out-of-stock variants cannot be added to the cart. Stock is tracked per variant SKU.' },
  ];
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black">FAQ</h1>
      <div className="mt-6 space-y-3">
        {faqs.map((f) => (
          <div key={f.q} className="rounded-2xl border bg-white p-5">
            <h2 className="font-black text-slate-900">{f.q}</h2>
            <p className="mt-1 text-sm text-slate-700">{f.a}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
