-- ═══════════════════════════════════════════════════════════
--  TSENA — Schéma de base de données Supabase
--  Copiez ce fichier dans l'éditeur SQL de votre projet
--  Supabase : https://app.supabase.com → SQL Editor → New query
-- ═══════════════════════════════════════════════════════════

-- Extension UUID (déjà activée sur Supabase par défaut)
create extension if not exists "pgcrypto";

-- ───────────────────────────────────────────
-- TABLE : profiles
-- Étend auth.users avec les données métier
-- ───────────────────────────────────────────
create table public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  first_name    text not null,
  last_name     text not null,
  birth_year    smallint,
  phone         text,
  avatar_url    text,
  is_seller     boolean default false,
  is_phone_verified boolean default false,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ───────────────────────────────────────────
-- TABLE : products
-- Annonces publiées par les vendeurs
-- ───────────────────────────────────────────
create table public.products (
  id            uuid default gen_random_uuid() primary key,
  seller_id     uuid references public.profiles(id) on delete cascade not null,
  title         text not null,
  category      text not null
    check (category in ('electronique','vetements','maison','sports','services','tendances')),
  price         bigint not null check (price > 0),   -- en Ariary
  description   text,
  image_url     text,
  is_sold       boolean default false,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ───────────────────────────────────────────
-- TABLE : reviews
-- Avis et notations par produit
-- ───────────────────────────────────────────
create table public.reviews (
  id            uuid default gen_random_uuid() primary key,
  product_id    uuid references public.products(id) on delete cascade not null,
  reviewer_id   uuid references public.profiles(id) on delete cascade not null,
  rating        smallint not null check (rating >= 1 and rating <= 5),
  comment       text,
  created_at    timestamptz default now(),
  unique(product_id, reviewer_id)   -- un seul avis par utilisateur par produit
);

-- ───────────────────────────────────────────
-- Trigger : mise à jour automatique de updated_at
-- ───────────────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_profiles
  before update on public.profiles
  for each row execute function update_updated_at();

create trigger set_updated_at_products
  before update on public.products
  for each row execute function update_updated_at();

-- ───────────────────────────────────────────
-- Row Level Security (RLS)
-- ───────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.products  enable row level security;
alter table public.reviews   enable row level security;

-- Profiles : lecture publique, écriture uniquement par le propriétaire
create policy "profiles_select_all"  on public.profiles for select using (true);
create policy "profiles_insert_self" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_self" on public.profiles for update using (auth.uid() = id);

-- Products : lecture publique, écriture par le vendeur
create policy "products_select_all"   on public.products for select using (true);
create policy "products_insert_auth"  on public.products for insert with check (auth.uid() = seller_id);
create policy "products_update_owner" on public.products for update using (auth.uid() = seller_id);
create policy "products_delete_owner" on public.products for delete using (auth.uid() = seller_id);

-- Reviews : lecture publique, écriture par l'auteur
create policy "reviews_select_all"   on public.reviews for select using (true);
create policy "reviews_insert_auth"  on public.reviews for insert with check (auth.uid() = reviewer_id);
create policy "reviews_delete_owner" on public.reviews for delete  using (auth.uid() = reviewer_id);

-- ───────────────────────────────────────────
-- Storage : buckets pour les images
-- ───────────────────────────────────────────
insert into storage.buckets (id, name, public)
  values ('product-images', 'product-images', true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('avatars', 'avatars', true)
  on conflict (id) do nothing;

-- Policies pour product-images
create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "product_images_auth_insert" on storage.objects
  for insert with check (bucket_id = 'product-images' and auth.uid() is not null);

create policy "product_images_owner_delete" on storage.objects
  for delete using (
    bucket_id = 'product-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Policies pour avatars
create policy "avatars_public_read" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "avatars_owner_insert" on storage.objects
  for insert with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
