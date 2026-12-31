-- Run this SQL in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Chai',
  description text default '',
  price numeric(10,2) not null check (price >= 0),
  emoji text default '🍽️',
  available boolean not null default true,
  sort_order integer not null default 10,
  created_at timestamptz not null default now()
);

create table if not exists public.cafe_settings (
  id integer primary key check (id = 1),
  discount_percent numeric(5,2) not null default 0 check (discount_percent between 0 and 100),
  payment_qr_url text default '',
  upi_id text default ''
);
insert into public.cafe_settings(id) values (1) on conflict (id) do nothing;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  order_type text not null check (order_type in ('Dine-in','Takeaway')),
  table_no text default '',
  note text default '',
  items jsonb not null,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  status text not null default 'New' check (status in ('New','Accepted','Preparing','Ready','Completed','Rejected')),
  created_at timestamptz not null default now()
);

alter table public.menu_items enable row level security;
alter table public.cafe_settings enable row level security;
alter table public.orders enable row level security;

-- Public customers can read available menu and public discount settings.
create policy "Public can read menu" on public.menu_items for select to anon, authenticated using (available = true or auth.uid() is not null);
create policy "Public can read cafe settings" on public.cafe_settings for select to anon, authenticated using (true);

-- Public order creation. Admin dashboard can read and update orders after login.
create policy "Public can place orders" on public.orders for insert to anon, authenticated with check (true);
create policy "Admins can read orders" on public.orders for select to authenticated using (true);
create policy "Admins can update orders" on public.orders for update to authenticated using (true) with check (true);
create policy "Admins can manage menu" on public.menu_items for all to authenticated using (true) with check (true);
create policy "Admins can manage settings" on public.cafe_settings for all to authenticated using (true) with check (true);

-- Realtime order updates for the admin dashboard.
alter publication supabase_realtime add table public.orders;

-- Starter menu: edit or replace these from the admin panel.
insert into public.menu_items(name,category,description,price,emoji,sort_order) values
('Kulhad Chai','Chai','Our signature kadak chai, served desi style.',25,'☕',1),
('Masala Chai','Chai','A warming blend of chai and fragrant spices.',30,'🍵',2),
('Adrak Chai','Chai','Fresh ginger, strong tea and a little comfort.',30,'🫖',3),
('Cold Coffee','Coffee','Chilled, creamy and made for slow afternoons.',99,'🥤',4),
('Cappuccino','Coffee','Bold espresso with a soft, foamy finish.',119,'☕',5),
('Veg Sandwich','Food','Toasted bread with a fresh, crunchy filling.',89,'🥪',6),
('French Fries','Food','Golden, crisp and perfectly seasoned.',79,'🍟',7),
('Chocolate Brownie','Desserts','A rich little treat for your sweet tooth.',89,'🍫',8)
on conflict do nothing;
