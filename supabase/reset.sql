-- ============================================================================
-- Samsung Pakistan Storefront — Full Database Reset Script (reset.sql)
-- WARNING: Permanently drops all application tables, triggers, and functions.
-- After running reset.sql, re-run schema.sql followed by inserts.sql.
-- ============================================================================

-- 1. Drop Auth trigger and RPC functions
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

DROP FUNCTION IF EXISTS public.handle_new_user () CASCADE;

DROP FUNCTION IF EXISTS public.customer_signup (TEXT, TEXT, TEXT, BOOLEAN) CASCADE;

DROP FUNCTION IF EXISTS public.customer_signin (TEXT, TEXT) CASCADE;

DROP FUNCTION IF EXISTS public.delete_customer_account (UUID, TEXT) CASCADE;

DROP FUNCTION IF EXISTS public.delete_my_account () CASCADE;

DROP FUNCTION IF EXISTS public.set_updated_at () CASCADE;

-- 2. Drop tables in reverse dependency order
DROP TABLE IF EXISTS public.support_tickets CASCADE;

DROP TABLE IF EXISTS public.orders CASCADE;

DROP TABLE IF EXISTS public.user_payment_methods CASCADE;

DROP TABLE IF EXISTS public.user_addresses CASCADE;

DROP TABLE IF EXISTS public.vouchers CASCADE;

DROP TABLE IF EXISTS public.stores CASCADE;

DROP TABLE IF EXISTS public.product_rich_details CASCADE;

DROP TABLE IF EXISTS public.product_configurators CASCADE;

DROP TABLE IF EXISTS public.store_settings CASCADE;

DROP TABLE IF EXISTS public.products CASCADE;

DROP TABLE IF EXISTS public.profiles CASCADE;