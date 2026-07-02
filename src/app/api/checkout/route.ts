import { NextResponse } from 'next/server';
import { calculateEpaygamesTotal, generateEpaygamesTransaction, getEpaygamesConfig, makeOrderReference, splitCustomerName } from '@/lib/epaygames';
import { calculateShipping, createOrder, getVariantsByIds } from '@/lib/db';

type CheckoutItemInput = { variantId?: unknown; quantity?: unknown };

type CheckoutFormInput = {
  name?: unknown;
  mobile?: unknown;
  email?: unknown;
  streetAddress?: unknown;
  barangay?: unknown;
  city?: unknown;
  province?: unknown;
  provinceCode?: unknown;
  postalCode?: unknown;
  landmark?: unknown;
  notes?: unknown;
};

function asString(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function siteOriginFrom(request: Request) {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || new URL(request.url).origin;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const channelCode = asString(body?.channelCode);
  const form = (body?.form ?? {}) as CheckoutFormInput;
  const itemsInput = Array.isArray(body?.items) ? (body.items as CheckoutItemInput[]) : [];

  if (!channelCode) return NextResponse.json({ error: 'Please select a payment channel.' }, { status: 400 });
  if (!itemsInput.length) return NextResponse.json({ error: 'Your cart is empty.' }, { status: 400 });

  const requiredFields = [
    ['Full name', form.name],
    ['Mobile number', form.mobile],
    ['Street address', form.streetAddress],
    ['Barangay', form.barangay],
    ['City / Municipality', form.city],
    ['Province', form.province],
    ['Postal code', form.postalCode],
  ];
  const missing = requiredFields.filter(([, value]) => !asString(value)).map(([label]) => label);
  if (missing.length) return NextResponse.json({ error: `Missing required fields: ${missing.join(', ')}` }, { status: 400 });

  // Resolve every cart line to a variant, recomputing price/weight server-side.
  const variantIds = itemsInput.map((item) => asString(item.variantId)).filter(Boolean);
  if (!variantIds.length) return NextResponse.json({ error: 'Cart contains no valid variants.' }, { status: 400 });

  const resolved = getVariantsByIds(variantIds);
  const variantRows = resolved.map(({ variant, product }) => ({
    id: variant.id,
    label: variant.label,
    price: Number(variant.price),
    weight_grams: variant.weight_grams,
    stock: variant.stock,
    product: { id: product.id, slug: product.slug, name: product.name, is_bulk: product.is_bulk, moq: product.moq },
  }));

  const lineItems = itemsInput.map((item) => {
    const variantId = asString(item.variantId);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) return { error: 'Invalid quantity.' };
    const variant = variantRows.find((v) => v.id === variantId);
    if (!variant) return { error: 'Cart contains an unavailable variant. Refresh and try again.' };
    if (variant.stock < quantity) return { error: `Not enough stock for ${variant.product.name} (${variant.label}). Only ${variant.stock} left.` };
    if (variant.product.is_bulk && quantity < variant.product.moq) {
      return { error: `${variant.product.name} requires a minimum of ${variant.product.moq} pcs (bulk).` };
    }
    return {
      variantId: variant.id,
      productId: variant.product.id,
      name: variant.product.name,
      variantLabel: variant.label,
      quantity,
      unitPrice: Number(variant.price),
      lineTotal: Number((Number(variant.price) * quantity).toFixed(2)),
      weightGrams: variant.weight_grams,
    };
  });

  const failure = lineItems.find((item) => 'error' in item);
  if (failure && 'error' in failure) return NextResponse.json({ error: failure.error }, { status: 400 });

  const validItems = lineItems.filter((item): item is Exclude<typeof item, { error: string }> => !('error' in item));
  const subtotal = Number(validItems.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));

  // Shipping: zone by province, bracket by total weight.
  const provinceCode = asString(form.provinceCode);
  const totalWeight = validItems.reduce((sum, item) => sum + item.weightGrams * item.quantity, 0);
  const shipping = await calculateShipping(provinceCode, asString(form.province), totalWeight);
  const shippingFee = shipping.fee;

  // Gateway amount = goods + shipping. The gateway adds its service fee on top.
  const gatewayBase = Number((subtotal + shippingFee).toFixed(2));
  const config = getEpaygamesConfig();
  if (gatewayBase < 0.01 || gatewayBase > config.maxAmount) {
    return NextResponse.json(
      { error: `Gateway payment total must be between ₱0.01 and ₱${config.maxAmount.toLocaleString('en-PH')}.` },
      { status: 400 },
    );
  }

  // Service fee from the gateway (falls back to 0 when unconfigured).
  let serviceFee = 0;
  if (config.isConfigured) {
    try {
      const quote = await calculateEpaygamesTotal(channelCode, gatewayBase);
      serviceFee = Number(quote.service_fee ?? 0);
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : 'Unable to calculate gateway fee.' },
        { status: 502 },
      );
    }
  }

  const total = Number((gatewayBase + serviceFee).toFixed(2));
  const referenceNo = makeOrderReference();
  const origin = siteOriginFrom(request);
  const successRedirectUrl = `${origin}/order-success?order=${encodeURIComponent(referenceNo)}&payment=pending`;
  const failureRedirectUrl = `${origin}/payment-failed?order=${encodeURIComponent(referenceNo)}`;
  const callbackWebhookUrl = process.env.EPAYGAMES_WEBHOOK_URL || (process.env.NEXT_PUBLIC_SITE_URL ? `${origin}/api/payment/webhook` : undefined);
  const { firstName, lastName } = splitCustomerName(asString(form.name));
  const address = [form.streetAddress, form.barangay, form.city, form.province, form.postalCode].map(asString).filter(Boolean).join(', ');

  const shippingAddress = {
    street: asString(form.streetAddress),
    barangay: asString(form.barangay),
    city: asString(form.city),
    province: asString(form.province),
    postal_code: asString(form.postalCode),
  };

  const orderSummary = {
    referenceNo,
    total,
    subtotal,
    serviceFee,
    shippingFee,
    lineItems: validItems.map((item) => ({
      productId: item.productId,
      name: item.name,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    customer: {
      name: asString(form.name),
      mobile: asString(form.mobile),
      email: asString(form.email),
      address,
    },
  };

  // Manual mode: gateway not configured — capture the order as pending and stop.
  if (!config.isConfigured) {
    await createOrder({
      referenceNo,
      customerName: asString(form.name),
      customerEmail: asString(form.email),
      customerMobile: asString(form.mobile),
      shippingAddress,
      status: 'pending',
      subtotal,
      serviceFee,
      shippingFee,
      total,
      paymentChannel: channelCode,
      idempotencyKey: referenceNo,
      items: validItems.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
    }).catch((err) => console.error('Failed to save manual order:', err));

    return NextResponse.json({
      mode: 'manual_setup_required',
      order: orderSummary,
      redirectUrl: `/order-success?order=${encodeURIComponent(referenceNo)}&payment=setup-required`,
      message: 'Order captured. Add Epaygames environment variables to enable automatic payment-link generation.',
    });
  }

  try {
    const transaction = await generateEpaygamesTransaction({
      channelCode,
      amount: gatewayBase,
      referenceNo,
      successRedirectUrl,
      failureRedirectUrl,
      callbackWebhookUrl,
      customer: {
        email: asString(form.email),
        mobileNumber: asString(form.mobile).replace(/^\+?63|^0/, ''),
        firstName,
        lastName,
        city: asString(form.city),
        state: asString(form.province),
        zipCode: asString(form.postalCode),
        address,
      },
    });

    if (!transaction.web_payment_url) {
      return NextResponse.json({ error: 'Gateway did not return a web payment URL.' }, { status: 502 });
    }

    // Save the order with the REAL service/shipping fees + idempotency key.
    await createOrder({
      referenceNo,
      customerName: asString(form.name),
      customerEmail: asString(form.email),
      customerMobile: asString(form.mobile),
      shippingAddress,
      status: 'pending',
      subtotal,
      serviceFee,
      shippingFee,
      total,
      paymentChannel: channelCode,
      idempotencyKey: referenceNo,
      items: validItems.map((item) => ({
        productId: item.productId,
        variantId: item.variantId,
        name: item.name,
        variantLabel: item.variantLabel,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      })),
    });

    return NextResponse.json({
      mode: 'gateway_redirect',
      order: orderSummary,
      transaction,
      redirectUrl: transaction.web_payment_url,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unable to generate payment transaction.' },
      { status: 502 },
    );
  }
}
