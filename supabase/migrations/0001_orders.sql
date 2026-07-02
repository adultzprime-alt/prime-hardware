-- Prime Hardware — orders schema (catalog stays hardcoded in the app).
-- Only orders + order_items + stock audit live here.

create extension if not exists "pgcrypto";

create table orders (
  id uuid primary key default gen_random_uuid(),
  reference_no text unique not null,
  customer_name text not null,
  customer_email text not null,
  customer_mobile text not null,
  shipping_address jsonb not null default '{}'::jsonb,
  status text not null default 'pending' check (status in ('pending','completed','cancelled','refunded')),
  subtotal numeric(10,2) not null default 0,
  service_fee numeric(10,2) not null default 0,
  shipping_fee numeric(10,2) not null default 0,
  total numeric(10,2) not null default 0,
  payment_channel text not null default '',
  gateway_reference text,
  idempotency_key text unique,
  stock_decremented boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_status_idx on orders(status);
create index orders_created_idx on orders(created_at desc);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  variant_id text not null,
  product_name text not null,
  variant_label text not null default '',
  quantity int not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  line_total numeric(10,2) not null
);
create index order_items_order_idx on order_items(order_id);

create table stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id text not null,
  delta int not null,
  reason text not null default '',
  order_id uuid references orders(id) on delete set null,
  created_at timestamptz not null default now()
);
create index stock_movements_variant_idx on stock_movements(variant_id);

create or replace function touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;
create trigger orders_touch_updated_at before update on orders
  for each row execute function touch_updated_at();

alter table orders enable row level security;
alter table order_items enable row level security;
alter table stock_movements enable row level security;
-- All writes go through the service role (server). No public access for now.
