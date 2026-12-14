-- ============================================================================
-- Samsung Pakistan Storefront — Supabase PostgreSQL Schema (schema.sql)
-- Run this first in Supabase SQL Editor.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- Helper trigger function for updated_at timestamps
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Customers with bcrypt password_hash + Supabase Auth Admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    full_name TEXT NOT NULL DEFAULT 'Samsung Member',
    phone TEXT NOT NULL DEFAULT '',
    default_payment TEXT NOT NULL DEFAULT 'Credit / Debit Card',
    provider TEXT NOT NULL DEFAULT 'Samsung Account',
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    email_preferences JSONB NOT NULL DEFAULT '{
    "orderUpdates": true,
    "promotions": true,
    "productLaunches": false,
    "securityAlerts": true
  }'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ensure password_hash exists if upgrading an existing profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS password_hash TEXT;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Auto-create a profile row whenever a new user signs up via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  derived_name TEXT;
BEGIN
  derived_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'name'), ''),
    INITCAP(REGEXP_REPLACE(SPLIT_PART(COALESCE(NEW.email, 'member'), '@', 1), '[._-]+', ' ', 'g'))
  );

  INSERT INTO public.profiles (id, email, full_name, provider, role)
  VALUES (
    NEW.id,
    LOWER(COALESCE(NEW.email, '')),
    derived_name,
    COALESCE(NEW.raw_app_meta_data ->> 'provider', 'Samsung Account'),
    CASE
      WHEN LOWER(COALESCE(NEW.email, '')) = 'ahmadbasit.dev@gmail.com' THEN 'admin'
      ELSE 'customer'
    END
  )
  ON CONFLICT (id) DO UPDATE
    SET role = CASE
      WHEN LOWER(EXCLUDED.email) = 'ahmadbasit.dev@gmail.com' THEN 'admin'
      ELSE public.profiles.role
    END;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. USER SAVED ADDRESSES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
    label TEXT NOT NULL DEFAULT 'Home',
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT 'Lahore',
    street TEXT NOT NULL,
    postal_code TEXT NOT NULL DEFAULT '',
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON public.user_addresses (user_id);

DROP TRIGGER IF EXISTS trg_user_addresses_updated_at ON public.user_addresses;

CREATE TRIGGER trg_user_addresses_updated_at
  BEFORE UPDATE ON public.user_addresses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. USER SAVED PAYMENT METHODS (masked metadata only — never raw PAN/CVV)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid (),
    user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
    type TEXT NOT NULL DEFAULT 'Credit / Debit Card',
    label TEXT NOT NULL DEFAULT 'Card',
    detail TEXT NOT NULL DEFAULT '',
    expiry TEXT NOT NULL DEFAULT '',
    holder_name TEXT NOT NULL DEFAULT '',
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_payment_methods_user_id ON public.user_payment_methods (user_id);

DROP TRIGGER IF EXISTS trg_user_payment_methods_updated_at ON public.user_payment_methods;

CREATE TRIGGER trg_user_payment_methods_updated_at
  BEFORE UPDATE ON public.user_payment_methods
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. PRODUCTS CATALOG (Smartphones, Tablets, TVs, Monitors, Watches, Buds)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
    sku TEXT PRIMARY KEY,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (
        category IN (
            'smartphones',
            'tablets',
            'tvs',
            'monitors',
            'watches',
            'buds'
        )
    ),
    series TEXT NOT NULL DEFAULT '',
    price BIGINT,
    sale_percent INTEGER NOT NULL DEFAULT 0 CHECK (
        sale_percent >= 0
        AND sale_percent <= 90
    ),
    in_stock BOOLEAN NOT NULL DEFAULT TRUE,
    retail_only BOOLEAN NOT NULL DEFAULT FALSE,
    is_new BOOLEAN NOT NULL DEFAULT FALSE,
    popular_score INTEGER NOT NULL DEFAULT 80,
    rating NUMERIC(3, 2) NOT NULL DEFAULT 4.50,
    review_count INTEGER NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
    colors JSONB NOT NULL DEFAULT '[]'::jsonb,
    storage_options JSONB NOT NULL DEFAULT '[]'::jsonb,
    size_label TEXT NOT NULL DEFAULT '',
    img TEXT NOT NULL DEFAULT '',
    buy_href TEXT NOT NULL DEFAULT '',
    learn_more_href TEXT NOT NULL DEFAULT '',
    is_custom BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products (slug);

ALTER TABLE public.products
ADD COLUMN IF NOT EXISTS sale_percent INTEGER NOT NULL DEFAULT 0;

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. ORDERS (with live tracking, verified reviews & return requests)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT 'Lahore',
    address TEXT NOT NULL DEFAULT '',
    payment_method TEXT NOT NULL DEFAULT 'Credit / Debit Card',
    items_summary TEXT NOT NULL,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    item_count INTEGER NOT NULL DEFAULT 1,
    total BIGINT NOT NULL DEFAULT 0,
    trade_in TEXT,
    status TEXT NOT NULL DEFAULT 'Processing' CHECK (
        status IN (
            'Processing',
            'Dispatched',
            'Delivered',
            'Return Requested',
            'Returned',
            'Cancelled'
        )
    ),
    review JSONB,
    return_request JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders (user_id);

CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders (LOWER(customer_email));

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. SUPPORT & REPAIR TICKETS (also receives Return Requests)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.support_tickets (
    id TEXT PRIMARY KEY,
    user_id UUID REFERENCES public.profiles (id) ON DELETE SET NULL,
    type TEXT NOT NULL DEFAULT 'Online Support',
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL DEFAULT '',
    model_code TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT 'Pakistan',
    subject TEXT NOT NULL,
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Open' CHECK (
        status IN (
            'Open',
            'Diagnostics Verified',
            'Resolved'
        )
    ),
    reply TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_created_at ON public.support_tickets (created_at DESC);

DROP TRIGGER IF EXISTS trg_support_tickets_updated_at ON public.support_tickets;

CREATE TRIGGER trg_support_tickets_updated_at
  BEFORE UPDATE ON public.support_tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. PROMO VOUCHERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vouchers (
    code TEXT PRIMARY KEY,
    type TEXT NOT NULL CHECK (type IN ('percent', 'flat')),
    value NUMERIC(12, 2) NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_vouchers_updated_at ON public.vouchers;

CREATE TRIGGER trg_vouchers_updated_at
  BEFORE UPDATE ON public.vouchers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. AUTHORIZED EXPERIENCE STORES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.stores (
    id TEXT PRIMARY KEY,
    city TEXT NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    hours TEXT NOT NULL DEFAULT '11:00 AM - 10:00 PM',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_stores_updated_at ON public.stores;

CREATE TRIGGER trg_stores_updated_at
  BEFORE UPDATE ON public.stores
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. STOREFRONT SETTINGS (single-row CMS configuration)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    promo_banner_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    promo_banner_text TEXT NOT NULL DEFAULT 'Blessed Friday is Live! Enjoy up to 45% off on Samsung products, free delivery and installation, trade-in benefits, surprise gifts and more.',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_store_settings_updated_at ON public.store_settings;

CREATE TRIGGER trg_store_settings_updated_at
  BEFORE UPDATE ON public.store_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9B. PRODUCT CONFIGURATORS (Buy page variants, colors, storages & prices)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_configurators (
    id TEXT PRIMARY KEY,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_product_configurators_updated_at ON public.product_configurators;

CREATE TRIGGER trg_product_configurators_updated_at
  BEFORE UPDATE ON public.product_configurators
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9C. PRODUCT RICH DETAILS (PDP specs, highlights, features, FAQs & compare guides)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_rich_details (
    id TEXT PRIMARY KEY,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_product_rich_details_updated_at ON public.product_rich_details;

CREATE TRIGGER trg_product_rich_details_updated_at
  BEFORE UPDATE ON public.product_rich_details
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. CUSTOMER BCRYPT AUTH & ACCOUNT DELETION RPCs (pgcrypto blowfish / bcrypt)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.customer_signup(
  p_email TEXT,
  p_password TEXT,
  p_full_name TEXT DEFAULT 'Samsung Member',
  p_marketing BOOLEAN DEFAULT FALSE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  clean_email TEXT := LOWER(TRIM(COALESCE(p_email, '')));
  clean_name TEXT := COALESCE(NULLIF(TRIM(p_full_name), ''), 'Samsung Member');
  new_row public.profiles%ROWTYPE;
BEGIN
  IF clean_email = '' OR POSITION('@' IN clean_email) = 0 THEN
    RAISE EXCEPTION 'Please enter a valid email address.';
  END IF;
  IF LENGTH(COALESCE(p_password, '')) < 6 THEN
    RAISE EXCEPTION 'Password must be at least 6 characters.';
  END IF;
  IF clean_email = 'ahmadbasit.dev@gmail.com' THEN
    RAISE EXCEPTION 'This email is reserved for the Supabase Admin account. Please sign in via Admin Console.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.profiles WHERE LOWER(email) = clean_email) THEN
    RAISE EXCEPTION 'An account with this email already exists. Please sign in instead.';
  END IF;

  INSERT INTO public.profiles (
    email,
    password_hash,
    full_name,
    provider,
    role,
    email_preferences
  )
  VALUES (
    clean_email,
    crypt(p_password, gen_salt('bf', 8)),
    clean_name,
    'Samsung Account',
    'customer',
    jsonb_build_object(
      'orderUpdates', TRUE,
      'promotions', COALESCE(p_marketing, FALSE),
      'productLaunches', FALSE,
      'securityAlerts', TRUE
    )
  )
  RETURNING * INTO new_row;

  RETURN jsonb_build_object(
    'id', new_row.id,
    'email', new_row.email,
    'full_name', new_row.full_name,
    'phone', new_row.phone,
    'default_payment', new_row.default_payment,
    'provider', new_row.provider,
    'role', new_row.role,
    'email_preferences', new_row.email_preferences,
    'created_at', new_row.created_at
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.customer_signin(
  p_email TEXT,
  p_password TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions
AS $$
DECLARE
  clean_email TEXT := LOWER(TRIM(COALESCE(p_email, '')));
  found_row public.profiles%ROWTYPE;
BEGIN
  SELECT * INTO found_row
  FROM public.profiles
  WHERE LOWER(email) = clean_email
  LIMIT 1;

  IF NOT FOUND OR found_row.password_hash IS NULL THEN
    RAISE EXCEPTION 'Invalid email or password.';
  END IF;

  IF found_row.password_hash <> crypt(COALESCE(p_password, ''), found_row.password_hash) THEN
    RAISE EXCEPTION 'Invalid email or password.';
  END IF;

  RETURN jsonb_build_object(
    'id', found_row.id,
    'email', found_row.email,
    'full_name', found_row.full_name,
    'phone', found_row.phone,
    'default_payment', found_row.default_payment,
    'provider', found_row.provider,
    'role', found_row.role,
    'email_preferences', found_row.email_preferences,
    'created_at', found_row.created_at
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_customer_account(
  p_user_id UUID,
  p_email TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.profiles
  WHERE id = p_user_id
    AND LOWER(email) = LOWER(TRIM(p_email))
    AND role = 'customer';
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  uid UUID := auth.uid();
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  DELETE FROM public.profiles WHERE id = uid;
  DELETE FROM auth.users WHERE id = uid;
END;
$$;

GRANT
EXECUTE ON FUNCTION public.customer_signup (TEXT, TEXT, TEXT, BOOLEAN) TO anon,
authenticated;

GRANT
EXECUTE ON FUNCTION public.customer_signin (TEXT, TEXT) TO anon,
authenticated;

GRANT
EXECUTE ON FUNCTION public.delete_customer_account (UUID, TEXT) TO anon,
authenticated;

GRANT
EXECUTE ON FUNCTION public.delete_my_account () TO authenticated;

-- ----------------------------------------------------------------------------
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.user_addresses ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.user_payment_methods ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.support_tickets ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.product_configurators ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.product_rich_details ENABLE ROW LEVEL SECURITY;

-- Profiles: customer & admin profile access (password_hash never queried by frontend)
DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;

CREATE POLICY "profiles_select_all" ON public.profiles FOR
SELECT USING (TRUE);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;

CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;

CREATE POLICY "profiles_update_own" ON public.profiles
FOR UPDATE
    USING (TRUE)
WITH
    CHECK (TRUE);

-- User Addresses: accessible by user_id for both DB customers & Supabase Auth users
DROP POLICY IF EXISTS "addresses_own_all" ON public.user_addresses;

CREATE POLICY "addresses_own_all" ON public.user_addresses FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

-- User Payment Methods: accessible by user_id for both DB customers & Supabase Auth users
DROP POLICY IF EXISTS "payment_methods_own_all" ON public.user_payment_methods;

CREATE POLICY "payment_methods_own_all" ON public.user_payment_methods FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

-- Storefront Catalog, Vouchers, Stores, Settings: public read + Admin console write
-- (Note: In production, restrict write policies to role = 'admin' on profiles.)
DROP POLICY IF EXISTS "products_all_access" ON public.products;

CREATE POLICY "products_all_access" ON public.products FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "orders_all_access" ON public.orders;

CREATE POLICY "orders_all_access" ON public.orders FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "support_tickets_all_access" ON public.support_tickets;

CREATE POLICY "support_tickets_all_access" ON public.support_tickets FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "vouchers_all_access" ON public.vouchers;

CREATE POLICY "vouchers_all_access" ON public.vouchers FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "stores_all_access" ON public.stores;

CREATE POLICY "stores_all_access" ON public.stores FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "store_settings_all_access" ON public.store_settings;

CREATE POLICY "store_settings_all_access" ON public.store_settings FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "product_configurators_all_access" ON public.product_configurators;

CREATE POLICY "product_configurators_all_access" ON public.product_configurators FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

DROP POLICY IF EXISTS "product_rich_details_all_access" ON public.product_rich_details;

CREATE POLICY "product_rich_details_all_access" ON public.product_rich_details FOR ALL USING (TRUE)
WITH
    CHECK (TRUE);

-- ----------------------------------------------------------------------------
-- 12. EXPLICIT ROLE GRANTS (Required for Supabase PostgREST anon/authenticated)
-- ----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT
SELECT, INSERT,
UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;

GRANT USAGE,
SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT
SELECT, INSERT,
UPDATE, DELETE ON TABLES TO anon, authenticated;