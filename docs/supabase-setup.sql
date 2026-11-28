-- Exclusive Store: Supabase setup (run once in the Supabase SQL editor)
-- Real auth comes from Supabase Auth (email/password, free tier).

-- Profiles mirror auth.users for display names.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

-- Catalog. Seeded from the demo API; admin-editable later.
create table if not exists public.products (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  category text,
  price numeric(10,2) not null,
  stock integer not null default 0,
  rating numeric(2,1),
  image_url text,
  created_at timestamptz not null default now()
);

-- Orders belong to the signed-in customer.
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'Processing'
    check (status in ('Processing','Shipped','Delivered','Cancelled')),
  payment_method text not null default 'demo_card'
    check (payment_method in ('demo_card','cod')),
  coupon text,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  shipping_name text,
  shipping_address text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders(id) on delete cascade,
  product_id bigint references public.products(id),
  title text not null,
  price numeric(10,2) not null,
  quantity integer not null check (quantity > 0)
);

-- Row Level Security: customers see only their own data; products are
-- readable by everyone but writable by admins only.
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "products readable by all" on public.products
  for select using (true);

create policy "own orders readable" on public.orders
  for select using (auth.uid() = user_id);
create policy "own orders insertable" on public.orders
  for insert with check (auth.uid() = user_id);

create policy "own order items readable" on public.order_items
  for select using (
    exists (select 1 from public.orders o
            where o.id = order_id and o.user_id = auth.uid()));
create policy "own order items insertable" on public.order_items
  for insert with check (
    exists (select 1 from public.orders o
            where o.id = order_id and o.user_id = auth.uid()));

-- Admin flag on profiles (set manually for the store owner). Admin
-- policies for order status updates and product management:
create or replace function public.is_admin() returns boolean as $$
  select coalesce((select (full_name = '__admin__') from public.profiles
                   where id = auth.uid()), false);
$$ language sql security definer stable;

create policy "admins update orders" on public.orders
  for update using (public.is_admin());
create policy "admins read all orders" on public.orders
  for select using (public.is_admin());
create policy "admins manage products" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

-- Auto-create a profile row on signup.
create or replace function public.handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
