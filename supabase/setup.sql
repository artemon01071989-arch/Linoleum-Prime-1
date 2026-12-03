-- Linoleum Prime shared catalog: run this entire script in Supabase SQL Editor.
-- Before running: replace artemon01071989@gmail.com with the email used for the store owner's Supabase Auth account.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  width text,
  price numeric(12,2) not null check (price > 0),
  description text default '',
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.store_admins (
  email text primary key
);

-- Change this address to the email that will sign in to the admin panel.
insert into public.store_admins(email)
values ('admin@example.com')
on conflict (email) do nothing;

alter table public.products enable row level security;
alter table public.store_admins enable row level security;

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.store_admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_store_admin() to authenticated;

drop policy if exists "Anyone can read products" on public.products;
create policy "Anyone can read products"
on public.products for select
to anon, authenticated
using (true);

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
on public.products for insert
to authenticated
with check (public.is_store_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
on public.products for update
to authenticated
using (public.is_store_admin())
with check (public.is_store_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
on public.products for delete
to authenticated
using (public.is_store_admin());

-- Public product photos; only an authenticated store admin can upload/delete.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
on storage.objects for select
to public
using (bucket_id = 'product-images');

drop policy if exists "Store admins can upload product images" on storage.objects;
create policy "Store admins can upload product images"
on storage.objects for insert
to authenticated
with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Store admins can update product images" on storage.objects;
create policy "Store admins can update product images"
on storage.objects for update
to authenticated
using (bucket_id = 'product-images' and public.is_store_admin())
with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Store admins can delete product images" on storage.objects;
create policy "Store admins can delete product images"
on storage.objects for delete
to authenticated
using (bucket_id = 'product-images' and public.is_store_admin());

-- Enable realtime updates so open catalogs can refresh when a product changes.
do $$
begin
  alter publication supabase_realtime add table public.products;
exception when duplicate_object then null;
when undefined_object then null;
end $$;
