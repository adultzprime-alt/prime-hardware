'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/lib/cart';
import { formatMoney } from '@/lib/db';

type PaymentChannel = { name: string; slug: string; code: string; logo: string; is_web_payment: boolean; category: { name: string; slug: string } };
type FeeQuote = { service_fee: number; total_amount: number; is_web_payment: boolean };
type ShippingQuote = { fee: number; originalFee: number; zone: string; promoLabel: string | null; isFreeShipping: boolean };
type LocationOption = { code: string; name: string };

const initialForm = {
  name: '',
  mobile: '',
  email: '',
  streetAddress: '',
  barangay: '',
  city: '',
  province: '',
  provinceCode: '',
  postalCode: '',
  landmark: '',
  notes: '',
};

export default function CheckoutPage() {
  const { items, subtotal, totalWeightGrams, clearCart } = useCart();
  const [form, setForm] = useState(initialForm);
  const [selectedChannel, setSelectedChannel] = useState('');
  const [gatewayConfigured, setGatewayConfigured] = useState(false);
  const [channelMessage, setChannelMessage] = useState('');
  const [feeQuote, setFeeQuote] = useState<FeeQuote | null>(null);
  const [shipping, setShipping] = useState<ShippingQuote | null>(null);
  const [provinceOptions, setProvinceOptions] = useState<LocationOption[]>([]);
  const [cityOptions, setCityOptions] = useState<LocationOption[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    fetch('/api/payment/channels')
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok && !p.channels) throw new Error(p.message || 'Unable to load payment channels.');
        return p;
      })
      .then((p: { configured: boolean; channels: PaymentChannel[]; message?: string }) => {
        if (!isMounted) return;
        const usable = p.channels.filter((c) => c.is_web_payment);
        setGatewayConfigured(p.configured);
        setChannelMessage(p.message ?? '');
        setSelectedChannel((cur) => cur || usable[0]?.code || '');
      })
      .catch((e: Error) => isMounted && setError(e.message));
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    let isMounted = true;
    fetch('/api/locations?type=provinces')
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw new Error(p.error || 'Unable to load provinces.');
        return p;
      })
      .then((p: { locations: LocationOption[] }) => isMounted && setProvinceOptions(p.locations))
      .catch((e: Error) => isMounted && setError(e.message));
    return () => { isMounted = false; };
  }, []);

  const updateProvince = (provinceCode: string) => {
    const province = provinceOptions.find((o) => o.code === provinceCode);
    setForm((f) => ({ ...f, provinceCode, province: province?.name ?? '', city: '' }));
    setCityOptions([]);
    setLoadingCities(Boolean(provinceCode));
    setShipping(null);
  };

  useEffect(() => {
    if (!form.provinceCode) return;
    let isMounted = true;
    const controller = new AbortController();
    fetch('/api/shipping/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provinceCode: form.provinceCode, province: form.province, totalGrams: totalWeightGrams }),
      signal: controller.signal,
    })
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw new Error(p.error || 'Unable to calculate shipping.');
        return p;
      })
      .then((p: { quote: ShippingQuote }) => isMounted && setShipping(p.quote))
      .catch((e: Error) => { if (e.name !== 'AbortError' && isMounted) setShipping(null); });
    return () => { controller.abort(); isMounted = false; };
  }, [form.provinceCode, form.province, totalWeightGrams]);

  useEffect(() => {
    if (!form.provinceCode) return;
    let isMounted = true;
    fetch(`/api/locations?type=cities&provinceCode=${encodeURIComponent(form.provinceCode)}`)
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw new Error(p.error || 'Unable to load cities.');
        return p;
      })
      .then((p: { locations: LocationOption[] }) => isMounted && setCityOptions(p.locations))
      .catch((e: Error) => isMounted && (setCityOptions([]), setError(e.message)))
      .finally(() => isMounted && setLoadingCities(false));
    return () => { isMounted = false; };
  }, [form.provinceCode]);

  const shippingFee = shipping?.fee ?? 0;
  const originalShippingFee = shipping?.originalFee ?? shippingFee;
  const gatewayBase = subtotal + shippingFee;

  useEffect(() => {
    if (!selectedChannel || !gatewayBase) return;
    const controller = new AbortController();
    fetch('/api/payment/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channelCode: selectedChannel, amount: gatewayBase }),
      signal: controller.signal,
    })
      .then(async (r) => {
        const p = await r.json();
        if (!r.ok) throw new Error(p.error || 'Unable to calculate gateway fee.');
        return p;
      })
      .then((p: { quote: FeeQuote; configured: boolean; message?: string }) => {
        setFeeQuote(p.quote);
        setGatewayConfigured(p.configured);
        if (p.message) setChannelMessage(p.message);
      })
      .catch((e: Error) => { if (e.name !== 'AbortError') { setFeeQuote(null); setError(e.message); } });
    return () => controller.abort();
  }, [selectedChannel, gatewayBase]);

  const serviceFee = items.length ? (feeQuote?.service_fee ?? 0) : 0;
  const total = items.length ? (feeQuote?.total_amount ?? gatewayBase) : 0;

  const placeOrder = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!items.length) { setError('Your cart is empty.'); return; }
    setSubmitting(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelCode: selectedChannel,
          form,
          items: items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Unable to start checkout.');

      window.sessionStorage.setItem('prime-hardware-last-order', JSON.stringify(payload.order));
      clearCart();

      if (payload.mode === 'gateway_redirect' && typeof payload.redirectUrl === 'string') {
        window.location.assign(payload.redirectUrl);
        return;
      }
      window.location.assign(payload.redirectUrl || `/order-success?order=${encodeURIComponent(payload.order.referenceNo)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const checkoutItems = useMemo(() => items, [items]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-black">Secure checkout</h1>
      <p className="mt-1 text-slate-600">Enter delivery details, then continue to the secure Epaygames payment page.</p>

      {channelMessage ? <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-900">{channelMessage}</div> : null}
      {error ? <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{error}</div> : null}

      <form onSubmit={placeOrder} className="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <section className="space-y-6">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black">Customer details</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="grid min-w-0 gap-1 text-sm font-bold">Full name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold">Mobile number<input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="09XX XXX XXXX" className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold md:col-span-2">Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-black">Delivery address</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <label className="grid min-w-0 gap-1 text-sm font-bold md:col-span-2">Street address / house no. / building<input required value={form.streetAddress} onChange={(e) => setForm({ ...form, streetAddress: e.target.value })} autoComplete="street-address" className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold">Province<select required value={form.provinceCode} onChange={(e) => updateProvince(e.target.value)} autoComplete="address-level1" className="w-full min-w-0 rounded-xl border bg-white px-4 py-3 font-normal"><option value="">Select province</option>{provinceOptions.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold">City / Municipality<select required disabled={!form.provinceCode || loadingCities} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} autoComplete="address-level2" className="w-full min-w-0 rounded-xl border bg-white px-4 py-3 font-normal disabled:bg-slate-100"><option value="">{loadingCities ? 'Loading cities...' : form.provinceCode ? 'Select city / municipality' : 'Select province first'}</option>{cityOptions.map((c) => <option key={c.code} value={c.name}>{c.name}</option>)}</select></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold">Barangay<input required value={form.barangay} onChange={(e) => setForm({ ...form, barangay: e.target.value })} className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold">Postal code<input required value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} inputMode="numeric" autoComplete="postal-code" className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold">Landmark / delivery notes<input value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
              <label className="grid min-w-0 gap-1 text-sm font-bold md:col-span-2">Order notes<textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Preferred finishes, bulk notes..." className="w-full min-w-0 rounded-xl border px-4 py-3 font-normal" /></label>
            </div>
          </div>
        </section>

        <aside className="h-fit rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">Order summary</h2>
          {!items.length ? (
            <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">Your cart is empty. Add at least one item before continuing to payment.</div>
          ) : null}
          <div className="mt-4 max-h-72 space-y-3 overflow-auto">
            {checkoutItems.map((item) => (
              <div key={item.variantId} className="flex justify-between gap-3 text-sm">
                <span className="min-w-0">
                  <span className="block font-bold">{item.quantity}× {item.name}</span>
                  {item.variantLabel ? <span className="block text-xs text-slate-500">{item.variantLabel}</span> : null}
                </span>
                <strong>{formatMoney(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><strong>{formatMoney(subtotal)}</strong></div>
            <div className="flex justify-between gap-3 text-slate-600">
              <span>Shipping {shipping ? `(${shipping.zone})` : ''}</span>
              <strong className="text-right">
                {!form.provinceCode ? 'Select province' : shipping?.isFreeShipping ? (
                  <span className="inline-flex items-center gap-2">
                    <span className="font-bold text-slate-400 line-through">{formatMoney(originalShippingFee)}</span>
                    <span className="text-green-700">{formatMoney(shippingFee)}</span>
                  </span>
                ) : formatMoney(shippingFee)}
              </strong>
            </div>
            <div className="flex justify-between text-slate-600"><span>Gateway fee</span><strong>{formatMoney(serviceFee)}</strong></div>
            <div className="flex justify-between text-lg font-black"><span>Total to pay</span><span>{formatMoney(total)}</span></div>
          </div>
          {shipping?.isFreeShipping ? (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3 text-xs font-bold text-green-800">
              Free shipping campaign applied. Your delivery fee is waived before payment.
            </div>
          ) : null}
          {items.length ? (
            <button disabled={!selectedChannel || submitting} className="mt-5 w-full rounded-xl bg-amber-500 py-3 font-black text-white disabled:bg-slate-300">
              {submitting ? 'Starting checkout...' : gatewayConfigured ? 'Continue to Payment' : 'Place Order Request'}
            </button>
          ) : (
            <Link href="/catalog" className="mt-5 block rounded-xl bg-amber-500 py-3 text-center font-black text-white">Shop products</Link>
          )}
        </aside>
      </form>
    </main>
  );
}
