import Link from 'next/link';

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black">About Prime Hardware</h1>
      <div className="prose mt-4 text-slate-700">
        <p>Prime Hardware is a budget-friendly hardware essentials store — faucets, bidets, chargers, cords, doorknobs, tools, and small appliances. We focus on the simple, DIY-fix parts you can install yourself, plus bulk packs for stores and contractors.</p>
        <p>Pay securely via Epaygames (GCash, Maya, Bayad) with delivery calculated by destination and weight.</p>
      </div>
      <Link href="/catalog" className="mt-6 inline-block rounded-xl bg-amber-500 px-6 py-3 font-black text-white">Shop the catalog</Link>
    </main>
  );
}
