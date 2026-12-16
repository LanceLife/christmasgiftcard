create table if not exists public.giftcard_test_orders (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  product_id text not null,
  amount integer not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  checkout_id text unique,
  checkout_url text,
  payment_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check ((checkout_id is null) = (checkout_url is null)),
  check ((payment_id is null) = (paid_at is null))
);

alter table public.giftcard_test_orders enable row level security;
revoke all on table public.giftcard_test_orders from public, anon, authenticated;
grant select, insert, update on table public.giftcard_test_orders to service_role;
