import Link from 'next/link';

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-black">Contact us</h1>
      <div className="mt-4 rounded-2xl border bg-white p-6 text-slate-700">
        <p>Have a question about an order, bulk pricing, or availability? Reach out:</p>
        <ul className="mt-3 space-y-1 text-sm">
          <li>Email: <strong>support@primehardware.store</strong></li>
          <li>Mobile: <strong>09XX XXX XXXX</strong></li>
        </ul>
      </div>
      <Link href="/catalog" className="mt-6 inline-block rounded-xl bg-amber-500 px-6 py-3 font-black text-white">Back to catalog</Link>
    </main>
  );
}
