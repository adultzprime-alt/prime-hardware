// Prime Hardware — prototype data layer.
// No database: catalog is hardcoded, orders live in an in-memory store.
// The public API mirrors the earlier Supabase version so the checkout, webhook,
// admin, and UI keep working unchanged. NOTE: the in-memory order store resets
// on server restart and is per-instance — fine for a prototype, not for live.

// ---------- types ----------
export type Category = { id: string; slug: string; name: string };

export type ProductVariant = {
  id: string;
  product_id: string;
  sku: string;
  label: string;
  price: number;
  compare_at: number | null;
  weight_grams: number;
  stock: number;
  is_default: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  description: string;
  image_path: string | null;
  rating: number;
  sold: number;
  badge: string | null;
  is_bulk: boolean;
  moq: number;
  status: string;
  created_at: string;
  category: { slug: string; name: string };
  variants: ProductVariant[];
};

export type Order = {
  id: string;
  reference_no: string;
  customer_name: string;
  customer_email: string;
  customer_mobile: string;
  shipping_address: {
    street?: string;
    barangay?: string;
    city?: string;
    province?: string;
    postal_code?: string;
  };
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  subtotal: number;
  service_fee: number;
  shipping_fee: number;
  total: number;
  payment_channel: string;
  gateway_reference: string | null;
  idempotency_key: string | null;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  name: string;
  variant_label: string;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export type ShippingQuote = { fee: number; zone: string };

export type VariantWithProduct = ProductVariant & {
  product: { id: string; slug: string; name: string; brand: string } | null;
};

export type OrderInput = {
  referenceNo: string;
  customerName: string;
  customerEmail: string;
  customerMobile: string;
  shippingAddress: Order['shipping_address'];
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  subtotal: number;
  serviceFee: number;
  shippingFee: number;
  total: number;
  paymentChannel: string;
  idempotencyKey: string;
  items: {
    productId: string | null;
    variantId: string | null;
    name: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
};

// ---------- money ----------
export function formatMoney(price: number) {
  return `₱${price.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCardPrice(price: number) {
  return `₱${Math.round(price).toLocaleString('en-PH')}`;
}

// ---------- hardcoded catalog ----------
export const categories: Category[] = [
  { id: 'c-plumbing', slug: 'plumbing', name: 'Plumbing' },
  { id: 'c-electrical', slug: 'electrical', name: 'Electrical & Chargers' },
  { id: 'c-tools', slug: 'tools', name: 'Tools' },
  { id: 'c-fixtures', slug: 'hardware-fixtures', name: 'Hardware Fixtures' },
  { id: 'c-home', slug: 'home-essentials', name: 'Home Essentials' },
  { id: 'c-deals', slug: 'deals', name: 'Deals' },
];

function v(id: string, productId: string, sku: string, label: string, price: number, compare_at: number | null, weight_grams: number, stock: number, is_default: boolean): ProductVariant {
  return { id, product_id: productId, sku, label, price, compare_at, weight_grams, stock, is_default };
}

export const products: Product[] = [
  {
    id: 'p-faucet', slug: 'single-lever-basin-faucet', name: 'Single-Lever Basin Faucet', brand: 'Carter',
    description: 'Chrome-finish single-lever basin faucet with ceramic cartridge. Easy DIY install for bathroom or kitchen sinks.',
    image_path: 'https://images.unsplash.com/photo-1583845112203-29329902332e?w=600', rating: 4.7, sold: 540, badge: '15% OFF',
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-01T00:00:00.000Z',
    category: { slug: 'plumbing', name: 'Plumbing' },
    variants: [
      v('v-faucet-chrome', 'p-faucet', 'FAUC-SL-CHROME', 'Finish: Chrome', 690, 810, 1200, 40, true),
      v('v-faucet-black', 'p-faucet', 'FAUC-SL-BLACK', 'Finish: Matte Black', 790, 920, 1200, 18, false),
    ],
  },
  {
    id: 'p-bidet', slug: 'handheld-bidet-sprayer', name: 'Handheld Bidet Sprayer Kit', brand: 'CleanJet',
    description: 'Stainless steel handheld bidet sprayer with hose, wall mount, and T-adapter. Complete DIY kit.',
    image_path: 'https://images.unsplash.com/photo-1620626090209-4d77b2b9f6c1?w=600', rating: 4.6, sold: 320, badge: null,
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-02T00:00:00.000Z',
    category: { slug: 'plumbing', name: 'Plumbing' },
    variants: [v('v-bidet-ss', 'p-bidet', 'BIDET-HH-SS', 'Material: Stainless', 499, 580, 700, 60, true)],
  },
  {
    id: 'p-charger', slug: 'usb-c-fast-charger-20w', name: 'USB-C Fast Charger 20W', brand: 'VoltX',
    description: '20W USB-C PD fast charger. Compatible with most phones and small devices. Compact wall plug.',
    image_path: 'https://images.unsplash.com/photo-1583864954218-9bbc9baa9b8e?w=600', rating: 4.8, sold: 1200, badge: '10% OFF',
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-03T00:00:00.000Z',
    category: { slug: 'electrical', name: 'Electrical & Chargers' },
    variants: [
      v('v-charger-a', 'p-charger', 'CHG-USBC-20W', 'Plug: Type A (PH)', 249, 280, 120, 200, true),
      v('v-charger-bndl', 'p-charger', 'CHG-USBC-20W-BNDL', 'Bundle: Charger + 1m cable', 349, 420, 180, 90, false),
    ],
  },
  {
    id: 'p-cord', slug: 'surge-extension-cord-5m', name: 'Surge Protector Extension Cord 5m', brand: 'VoltX',
    description: '5-meter extension cord with 4 outlets and surge protection. Overload reset button. Grounded.',
    image_path: 'https://images.unsplash.com/photo-1585155419841-3206c40f4e1d?w=600', rating: 4.5, sold: 410, badge: null,
    is_bulk: true, moq: 5, status: 'active', created_at: '2026-06-04T00:00:00.000Z',
    category: { slug: 'electrical', name: 'Electrical & Chargers' },
    variants: [v('v-cord-5m', 'p-cord', 'CORD-SP-5M', 'Length: 5m', 399, 450, 900, 75, true)],
  },
  {
    id: 'p-doorknob', slug: 'privacy-doorknob-set', name: 'Privacy Doorknob Set', brand: 'LockRight',
    description: 'Bedroom/bathroom privacy doorknob set with latch and strike plate. Easy screwdriver install.',
    image_path: 'https://images.unsplash.com/photo-1554188248-986adbb6be87?w=600', rating: 4.4, sold: 230, badge: null,
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-05T00:00:00.000Z',
    category: { slug: 'hardware-fixtures', name: 'Hardware Fixtures' },
    variants: [
      v('v-knob-chrome', 'p-doorknob', 'KNB-PRIV-CHROME', 'Finish: Chrome', 189, 220, 450, 120, true),
      v('v-knob-bronze', 'p-doorknob', 'KNB-PRIV-BRONZE', 'Finish: Bronze', 209, 240, 450, 40, false),
    ],
  },
  {
    id: 'p-chair', slug: 'steel-folding-chair', name: 'Steel Folding Chair', brand: 'SeatPro',
    description: 'Powder-coated steel folding chair. 120kg capacity. Folds flat for storage. Sold per piece.',
    image_path: 'https://images.unsplash.com/photo-1503602649788-4e30c8f1c8c5?w=600', rating: 4.3, sold: 180, badge: null,
    is_bulk: true, moq: 4, status: 'active', created_at: '2026-06-06T00:00:00.000Z',
    category: { slug: 'home-essentials', name: 'Home Essentials' },
    variants: [
      v('v-chair-black', 'p-chair', 'CHR-FOLD-BLACK', 'Color: Black', 549, 620, 5200, 50, true),
      v('v-chair-beige', 'p-chair', 'CHR-FOLD-BEIGE', 'Color: Beige', 549, 620, 5200, 20, false),
    ],
  },
  {
    id: 'p-screwdriver', slug: 'magnetic-screwdriver-set-10pc', name: 'Magnetic Screwdriver Set 10-Piece', brand: 'TurnPro',
    description: '10-piece magnetic screwdriver set with Phillips, flat, and precision bits. Rust-resistant shafts.',
    image_path: 'https://images.unsplash.com/photo-1504346430712-677b6c9d8c6e?w=600', rating: 4.7, sold: 360, badge: '18% OFF',
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-07T00:00:00.000Z',
    category: { slug: 'tools', name: 'Tools' },
    variants: [v('v-sd-10pc', 'p-screwdriver', 'TOOL-SD-10PC', 'Set: 10 pieces', 349, 425, 1100, 80, true)],
  },
  {
    id: 'p-hinge', slug: 'stainless-door-hinge-4inch', name: 'Stainless Door Hinge 4-inch (pair)', brand: 'LockRight',
    description: '4-inch stainless steel door hinge. Sold per pair with screws. Corrosion-resistant.',
    image_path: 'https://images.unsplash.com/photo-1554188248-986adbb6be87?w=600', rating: 4.5, sold: 290, badge: '20% OFF',
    is_bulk: true, moq: 10, status: 'active', created_at: '2026-06-08T00:00:00.000Z',
    category: { slug: 'deals', name: 'Deals' },
    variants: [v('v-hinge-4in', 'p-hinge', 'HNGE-4IN-SS', 'Size: 4 inch', 89, 112, 300, 200, true)],
  },
  {
    id: 'p-drill', slug: 'cordless-drill-18v', name: 'Cordless Drill Driver 18V', brand: 'TurnPro',
    description: '18V cordless drill driver with 2 batteries and charger. 25+1 torque settings. LED work light.',
    image_path: 'https://images.unsplash.com/photo-1572981770107-28c7f356e2ef?w=600', rating: 4.6, sold: 150, badge: '12% OFF',
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-09T00:00:00.000Z',
    category: { slug: 'tools', name: 'Tools' },
    variants: [v('v-drill-18v', 'p-drill', 'TOOL-DRILL-18V', 'Kit: 2 batteries', 1899, 2160, 2200, 25, true)],
  },
  {
    id: 'p-pvc', slug: 'pvc-pipe-1-2-inch-3m', name: 'PVC Pipe 1/2 inch 3m', brand: 'Carter',
    description: '1/2-inch PVC pipe, 3 meters. For water lines and DIY plumbing runs. Cut to length on site.',
    image_path: 'https://images.unsplash.com/photo-1581243696-4d6d3e1c5e1c?w=600', rating: 4.2, sold: 410, badge: null,
    is_bulk: true, moq: 6, status: 'active', created_at: '2026-06-10T00:00:00.000Z',
    category: { slug: 'plumbing', name: 'Plumbing' },
    variants: [v('v-pvc-3m', 'p-pvc', 'PIPE-PVC-12-3M', 'Length: 3m', 129, 145, 1500, 120, true)],
  },
  {
    id: 'p-bulb', slug: 'led-bulb-9w-e27-2pack', name: 'LED Bulb 9W E27 (2-pack)', brand: 'VoltX',
    description: '9W LED bulb, E27 base, daylight white. 2 pieces per pack. Low heat, long life.',
    image_path: 'https://images.unsplash.com/photo-1565814329452-e1dea5ca9e1a?w=600', rating: 4.7, sold: 680, badge: '15% OFF',
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-11T00:00:00.000Z',
    category: { slug: 'electrical', name: 'Electrical & Chargers' },
    variants: [v('v-bulb-2pk', 'p-bulb', 'BULB-LED-9W-2PK', 'Pack: 2 pieces', 179, 210, 280, 150, true)],
  },
  {
    id: 'p-shelf', slug: 'floating-wall-shelf-60cm', name: 'Floating Wall Shelf 60cm', brand: 'SeatPro',
    description: '60cm floating wall shelf with hidden brackets. MDF with laminate finish. Mounts on drywall or concrete.',
    image_path: 'https://images.unsplash.com/photo-1595229476691-5fc6c2e4c9bd?w=600', rating: 4.4, sold: 95, badge: null,
    is_bulk: false, moq: 1, status: 'active', created_at: '2026-06-12T00:00:00.000Z',
    category: { slug: 'home-essentials', name: 'Home Essentials' },
    variants: [
      v('v-shelf-oak', 'p-shelf', 'SHELF-FL-60-OAK', 'Finish: Oak', 349, null, 1800, 35, true),
      v('v-shelf-white', 'p-shelf', 'SHELF-FL-60-WHT', 'Finish: White', 349, null, 1800, 28, false),
    ],
  },
];

// ---------- catalog reads ----------
export async function getCategories(): Promise<Category[]> {
  return categories;
}

export async function getProducts(opts: { category?: string; query?: string; sort?: string } = {}): Promise<Product[]> {
  let list = products.filter((p) => p.status === 'active');

  if (opts.category && opts.category !== 'All') {
    list = list.filter((p) => p.category.slug === opts.category);
  }

  if (opts.query?.trim()) {
    const q = opts.query.toLowerCase();
    list = list.filter((p) => [p.name, p.brand, p.description, p.category.name].join(' ').toLowerCase().includes(q));
  }

  const sort = opts.sort ?? 'Popular';
  list = [...list].sort((a, b) => {
    if (sort === 'Latest') return b.created_at.localeCompare(a.created_at);
    if (sort === 'Price: Low to High') return minPrice(a) - minPrice(b);
    if (sort === 'Price: High to Low') return minPrice(b) - minPrice(a);
    if (sort === 'Biggest Discount') return discountPct(b) - discountPct(a);
    return b.sold - a.sold;
  });

  return list;
}

function minPrice(p: Product): number {
  return p.variants.length ? Math.min(...p.variants.map((x) => x.price)) : 0;
}

function discountPct(p: Product): number {
  let best = 0;
  for (const x of p.variants) {
    if (x.compare_at && x.compare_at > x.price) {
      best = Math.max(best, Math.round(((x.compare_at - x.price) / x.compare_at) * 100));
    }
  }
  return best;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getFeaturedProducts(limit = 12): Promise<Product[]> {
  return (await getProducts()).slice(0, limit);
}

/** Resolve variants by id with their parent product (server-side price/stock source of truth). */
export function getVariantsByIds(variantIds: string[]): Array<{ variant: ProductVariant; product: Product }> {
  const out: Array<{ variant: ProductVariant; product: Product }> = [];
  for (const id of variantIds) {
    for (const p of products) {
      const variant = p.variants.find((x) => x.id === id);
      if (variant) {
        out.push({ variant, product: p });
        break;
      }
    }
  }
  return out;
}

function findVariant(variantId: string): ProductVariant | undefined {
  for (const p of products) {
    const v = p.variants.find((x) => x.id === variantId);
    if (v) return v;
  }
  return undefined;
}

// ---------- shipping ----------
const OUTSIDE_LUZON = [
  'cebu', 'bohol', 'negros', 'iloilo', 'capiz', 'aklan', 'antique', 'leyte', 'samar',
  'davao', 'cotabato', 'zamboanga', 'misamis', 'bukidnon', 'camiguin', 'lanao',
  'maguindanao', 'sulu', 'tawi', 'basilan', 'agusan', 'surigao', 'compostela',
];

export async function calculateShipping(provinceCode: string, provinceName: string, totalGrams: number): Promise<ShippingQuote> {
  const isMetroManila = provinceCode === '130000000' || /metro manila/i.test(provinceName);
  const isOutsideLuzon = OUTSIDE_LUZON.some((n) => provinceName.toLowerCase().includes(n));
  const zone = isMetroManila ? 'Metro Manila' : isOutsideLuzon ? 'Outside Luzon' : 'Provincial';

  const rates: Record<string, Array<{ max: number; fee: number }>> = {
    'Metro Manila': [
      { max: 1000, fee: 60 }, { max: 5000, fee: 99 }, { max: 15000, fee: 169 }, { max: Infinity, fee: 320 },
    ],
    Provincial: [
      { max: 1000, fee: 99 }, { max: 5000, fee: 159 }, { max: 15000, fee: 279 }, { max: Infinity, fee: 499 },
    ],
    'Outside Luzon': [
      { max: 1000, fee: 139 }, { max: 5000, fee: 229 }, { max: 15000, fee: 389 }, { max: Infinity, fee: 650 },
    ],
  };

  const bracket = rates[zone].find((r) => totalGrams <= r.max) ?? rates[zone][rates[zone].length - 1];
  return { fee: bracket.fee, zone };
}

// ---------- in-memory order store ----------
const orderStore = new Map<string, { order: Order; items: OrderItem[] }>();
const decrementedOrders = new Set<string>(); // idempotency for stock decrement
const stockMovements: Array<{ variant_id: string; delta: number; reason: string; order_id: string | null; created_at: string }> = [];

function newId() {
  return `ord-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
}

export async function createOrder(input: OrderInput): Promise<Order> {
  const id = newId();
  const order: Order = {
    id,
    reference_no: input.referenceNo,
    customer_name: input.customerName,
    customer_email: input.customerEmail,
    customer_mobile: input.customerMobile,
    shipping_address: input.shippingAddress,
    status: input.status,
    subtotal: input.subtotal,
    service_fee: input.serviceFee,
    shipping_fee: input.shippingFee,
    total: input.total,
    payment_channel: input.paymentChannel,
    gateway_reference: null,
    idempotency_key: input.idempotencyKey,
    created_at: new Date().toISOString(),
  };
  const items: OrderItem[] = input.items.map((it, i) => ({
    id: `${id}-${i}`,
    order_id: id,
    product_id: it.productId,
    variant_id: it.variantId,
    name: it.name,
    variant_label: it.variantLabel,
    quantity: it.quantity,
    unit_price: it.unitPrice,
    line_total: it.lineTotal,
  }));
  orderStore.set(input.referenceNo, { order, items });
  return order;
}

export async function getOrder(referenceNo: string): Promise<{ order: Order | null; items: OrderItem[] }> {
  const entry = orderStore.get(referenceNo);
  if (!entry) return { order: null, items: [] };
  return { order: entry.order, items: entry.items };
}

export async function markOrderStatus(
  referenceNo: string,
  status: 'completed' | 'cancelled',
): Promise<{ order: Order | null; alreadyProcessed: boolean }> {
  const entry = orderStore.get(referenceNo);
  if (!entry) return { order: null, alreadyProcessed: false };

  if (entry.order.status === status) return { order: entry.order, alreadyProcessed: true };
  if (entry.order.status === 'completed' && status === 'cancelled') return { order: entry.order, alreadyProcessed: true };

  entry.order.status = status;
  return { order: entry.order, alreadyProcessed: false };
}

export async function setOrderGatewayReference(referenceNo: string, gatewayReference: string | null): Promise<void> {
  const entry = orderStore.get(referenceNo);
  if (entry) entry.order.gateway_reference = gatewayReference;
}

export async function getOrderItems(orderId: string): Promise<OrderItem[]> {
  for (const entry of orderStore.values()) {
    if (entry.order.id === orderId) return entry.items;
  }
  return [];
}

export async function decrementStockForOrder(orderId: string): Promise<{ ok: boolean; reason?: string }> {
  if (decrementedOrders.has(orderId)) return { ok: true }; // idempotent
  decrementedOrders.add(orderId);

  for (const entry of orderStore.values()) {
    if (entry.order.id !== orderId) continue;
    for (const item of entry.items) {
      if (!item.variant_id) continue;
      const variant = findVariant(item.variant_id);
      if (!variant) continue;
      const previous = variant.stock;
      variant.stock = Math.max(0, variant.stock - item.quantity);
      stockMovements.push({
        variant_id: variant.id,
        delta: variant.stock - previous,
        reason: 'order_completed',
        order_id: orderId,
        created_at: new Date().toISOString(),
      });
    }
    return { ok: true };
  }
  return { ok: false, reason: 'Order not found' };
}

// ---------- admin ----------
export async function listOrders(opts: { status?: string; limit?: number } = {}): Promise<Order[]> {
  let list = [...orderStore.values()].map((e) => e.order);
  if (opts.status && opts.status !== 'all') list = list.filter((o) => o.status === opts.status);
  list.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return list.slice(0, opts.limit ?? 100);
}

export async function adminUpdateOrderStatus(referenceNo: string, status: Order['status']): Promise<Order | null> {
  const entry = orderStore.get(referenceNo);
  if (!entry) return null;
  entry.order.status = status;
  return entry.order;
}

export async function listProductVariants(): Promise<VariantWithProduct[]> {
  const out: VariantWithProduct[] = [];
  for (const p of products) {
    for (const variant of p.variants) {
      out.push({ ...variant, product: { id: p.id, slug: p.slug, name: p.name, brand: p.brand } });
    }
  }
  return out;
}

export async function updateVariantStock(variantId: string, newStock: number, reason: string): Promise<void> {
  const variant = findVariant(variantId);
  if (!variant) throw new Error('Variant not found.');
  const clamped = Math.max(0, Math.floor(newStock));
  const previous = variant.stock;
  variant.stock = clamped;
  stockMovements.push({
    variant_id: variantId,
    delta: clamped - previous,
    reason: reason || 'admin_adjustment',
    order_id: null,
    created_at: new Date().toISOString(),
  });
}
