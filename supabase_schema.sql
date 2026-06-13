-- =====================================================================
-- AY BEAUTY ATELIER - SUPABASE DATABASE SCHEMA
-- Execute this SQL script inside the Supabase Query Editor to set up
-- all relational tables, RLS policies, and seed default datasets.
-- =====================================================================

-- 1. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT,
    price NUMERIC NOT NULL DEFAULT 0,
    category TEXT NOT NULL,
    images JSONB NOT NULL DEFAULT '[]'::jsonb,
    description TEXT,
    benefits JSONB NOT NULL DEFAULT '[]'::jsonb,
    variants JSONB,
    rating NUMERIC DEFAULT 5.0,
    "reviewsCount" INTEGER DEFAULT 0,
    "isBestSeller" BOOLEAN DEFAULT false,
    "isNew" BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & create permissive policies for public storefront access
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read-only access for products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Allow full access for authenticated admins" ON public.products FOR ALL USING (true) WITH CHECK (true);


-- 2. CUSTOMERS TABLE (B2B Accounts & VIP client profiles)
CREATE TABLE IF NOT EXISTS public.customers (
    id TEXT PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    city TEXT,
    "companyName" TEXT,
    tier TEXT DEFAULT 'Regular Client',
    "totalSpent" NUMERIC DEFAULT 0,
    "ordersCount" INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & create permissive policies for customer profiling
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read & write access on customers" ON public.customers FOR ALL USING (true) WITH CHECK (true);


-- 3. CONTENT CONFIGS TABLE (Storefront dynamic metatext and hero banners)
CREATE TABLE IF NOT EXISTS public.content_configs (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & policies
ALTER TABLE public.content_configs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read-only for content configs" ON public.content_configs FOR SELECT USING (true);
CREATE POLICY "Allow full access for authenticated admins on content" ON public.content_configs FOR ALL USING (true) WITH CHECK (true);


-- 4. ANALYTICS REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.analytics_reports (
    id TEXT PRIMARY KEY DEFAULT 'global_analytics',
    views INTEGER DEFAULT 0,
    orders INTEGER DEFAULT 0,
    revenue NUMERIC DEFAULT 0,
    "conversionRate" NUMERIC DEFAULT 0,
    "chartData" JSONB DEFAULT '[]'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & policies
ALTER TABLE public.analytics_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read and update on analytics" ON public.analytics_reports FOR ALL USING (true) WITH CHECK (true);


-- 5. STORE SETTINGS TABLE (Payment channels, shipping configurations, staff listings)
CREATE TABLE IF NOT EXISTS public.store_settings (
    id TEXT PRIMARY KEY DEFAULT 'global_config',
    payment_methods JSONB NOT NULL DEFAULT '{}'::jsonb,
    shipping_zones JSONB NOT NULL DEFAULT '[]'::jsonb,
    staff_permissions JSONB NOT NULL DEFAULT '[]'::jsonb,
    taxes_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & policies
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read-only for settings" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Allow active management on settings" ON public.store_settings FOR ALL USING (true) WITH CHECK (true);


-- =====================================================================
-- INITIAL DATA SEEDS
-- =====================================================================

-- Seed Products
INSERT INTO public.products (id, name, tagline, price, category, images, description, benefits, rating, "reviewsCount", "isBestSeller", "isNew") VALUES
('p1', 'Glow Essence Face Serum', 'Hydrate, Brighten & Youthful Glow', 51000, 'skincare', '["https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&w=800&q=80"]'::jsonb, 'A revolutionary hydrating serum packed with vitamin C, hyaluronic acid, and botanical extracts.', '["Visibly brightens dull skin tone", "Provides intense 24-hour hydration"]'::jsonb, 4.8, 128, true, false),
('p2', 'Velvet Satin Matte Lipstick', 'High-Impact Pigment, Featherlight Feel', 36750, 'makeup', '["https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=800&q=80"]'::jsonb, 'Coat your lips in rich, ultra-comfortable satin matte pigment infused with shea butter and jojoba seed oil.', '["Intense, rich hydration", "Transfer-resistant, long-wear performance"]'::jsonb, 4.9, 245, true, true),
('p3', 'L''Ambre Elixir Eau de Parfum', 'An Intimate Story Untold', 133500, 'fragrance', '["https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80"]'::jsonb, 'An elegant, sensual blend of warm amber, blooming night jasmine, and toasted vanilla bean.', '["Complex, evolving olfactory notes", "Long sillage"]'::jsonb, 4.7, 89, false, true),
('p4', 'Botanical Keratin Hair Treatment Oil', 'Silky Frizz-Free Radiance', 42000, 'haircare', '["https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=800&q=80"]'::jsonb, 'Revitalize dull, damaged hair with our lightweight keratin-infused treatment oil.', '["Tames persistent flyaways", "Deeply conditions damaged strands"]'::jsonb, 4.6, 72, false, false);

-- Seed Customers
INSERT INTO public.customers (id, "fullName", phone, address, city, "companyName", tier, "totalSpent", "ordersCount") VALUES
('c1', 'Florence Olamide', '+234 803 111 2233', 'Block C, Luxury Palms Estates', 'Lekki, Lagos', 'Luxe Salon Group Ltd', 'B2B Platinum Partner', 1850000, 14),
('c2', 'Chidi Emmanuel', '+234 815 444 5566', 'Apartment 4B, Hermitage Avenue', 'Wuse II, Abuja', 'Muna Cosmetics Inc.', 'B2B Gold wholesale', 980000, 8),
('c3', 'Aminat Lawal', '+234 902 777 8899', 'No. 12, Gwarinpa Boulevard', 'Gwarinpa, Abuja', '', 'VIP Retail Client', 345000, 4);

-- Seed Content Configs
INSERT INTO public.content_configs (key, value) VALUES
('heroTitle', 'REVEAL\nYOUR REAL\nRadiance & Glow.'),
('heroSubtitle', 'Discover meticulously curated skincare potions, satin-matte botanical pigments, and luxury aged fragrances. Designed to accent your natural features, formulated without parabens or harsh synthetics.'),
('promoBanner', 'Free shipping on orders over ₦75,000 | Instantly Checkout via WhatsApp, Telegram & Instagram'),
('activeCampaign', 'Summer Glow Solstice drops are now active. Exclusive limited editions.');

-- Seed Analytics
INSERT INTO public.analytics_reports (id, views, orders, revenue, "conversionRate", "chartData") VALUES
('global_analytics', 14205, 438, 28450000, 3.08, '[{"name": "Jan", "sales": 3200000, "traffic": 1200}, {"name": "Feb", "sales": 4500000, "traffic": 1800}, {"name": "Mar", "sales": 5120000, "traffic": 2200}, {"name": "Apr", "sales": 6100000, "traffic": 2900}, {"name": "May", "sales": 9530000, "traffic": 4100}, {"name": "Jun", "sales": 12450000, "traffic": 5800}]'::jsonb);

-- Seed Settings
INSERT INTO public.store_settings (id, payment_methods, shipping_zones, staff_permissions, taxes_config) VALUES
('global_config', '{"bankTransfer": true, "whatsAppPay": true, "paystack": false, "cashOnDelivery": true, "notes": "Access Bank: 0123456789 (AY BEAUTY ATELIER CO)"}'::jsonb, '[{"id": "sz1", "region": "Lagos Island & Lekki", "rate": 2500, "estDays": "1-2 Days"}, {"id": "sz2", "region": "Abuja & Port Harcourt", "rate": 4500, "estDays": "2-4 Days"}, {"id": "sz3", "region": "Other Nigerian states", "rate": 6000, "estDays": "3-7 Days"}]'::jsonb, '[{"role": "Administrator", "user": "admin@aybeauty.com", "writeAccess": true}, {"role": "Store Manager", "user": "manager@aybeauty.com", "writeAccess": true}]'::jsonb, '{"vat": 7.5, "customsFee": 2.5, "inclusive": true}'::jsonb);
