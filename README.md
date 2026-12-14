# Samsung Pakistan Storefront

A responsive Samsung Pakistan storefront-style web application built with React and Vite. It includes product discovery, product configuration, a shopping basket and checkout flow, customer accounts, support pages, and an administrator console. Supabase can provide persistent catalog, account, order, support, and store data; Gemini can power the customer shopping assistant and admin copilot.

> This repository is a software project, not an official Samsung service. Product and offer content may be sample or demonstration content. Verify all commercial, legal, pricing, and support information before using it with customers.

## Contents

- [Highlights](#highlights)
- [Technology](#technology)
- [Requirements](#requirements)
- [Quick start](#quick-start)
- [Environment configuration](#environment-configuration)
- [Supabase setup](#supabase-setup)
- [Application structure](#application-structure)
- [Routes](#routes)
- [Application behavior](#application-behavior)
- [Data and persistence](#data-and-persistence)
- [AI integrations](#ai-integrations)
- [Build and deployment](#build-and-deployment)
- [Validation](#validation)
- [Security and production readiness](#security-and-production-readiness)
- [Troubleshooting](#troubleshooting)

## Highlights

- Storefront landing page with hero content, product features, and product carousels.
- Product category finders for smartphones, TVs, monitors, watches, Galaxy Buds, and tablets, including filters and product comparisons.
- Product detail and buy/configuration flows, including model, color, and storage options where data is available.
- Persistent shopping basket with quantity updates, trade-in discounts, active voucher discounts, and checkout.
- Customer sign-in/sign-up, profile, saved addresses, payment-method display, orders, and preferences.
- Support content, FAQ search, ticket submission, and ticket tracking UI.
- Administrator dashboard for catalog overrides, orders, customer/support data, vouchers, store settings, and page inventory.
- Optional AI shopping assistant and administrator copilot, powered by Gemini.
- Media-focused service worker cache for repeat visits.
- Responsive interface styled in a shared Samsung-inspired design system.

## Technology

| Area | Technology |
| --- | --- |
| UI | React 19 |
| Build and development server | Vite 6 |
| Routing | React Router 7 |
| Database and authentication | Supabase JS client 2 / PostgreSQL |
| AI | Google Gemini `generateContent` API |
| Hosting configuration | Vercel rewrites and static asset headers; a Netlify `_redirects` file is also included |

The project uses JavaScript and JSX. There is no separate backend server in this repository.

## Requirements

- Node.js and npm versions supported by the installed Vite release.
- A Supabase project for database-backed functionality.
- A Gemini API key only if the AI features are needed.

## Quick start

From the repository root:

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` and set the variables described in [Environment configuration](#environment-configuration). Then start the local development server:

```powershell
npm run dev
```

Vite prints the local URL in the terminal (normally `http://localhost:5173`). Open it in a browser. The development server supports hot reload.

To create and inspect a production build:

```powershell
npm run build
npm run preview
```

`npm run preview` serves the generated `dist/` output locally. It is not a production hosting server.

## Environment configuration

The checked-in `.env.example` documents the variables used by the app:

| Variable | Required for | Description |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Database and Supabase Auth | Supabase project URL, available in the project API settings. |
| `VITE_SUPABASE_ANON_KEY` | Database and Supabase Auth | Supabase publishable/anon key. This is a browser client key and must be paired with correctly restricted database policies. |
| `VITE_GEMINI_API_KEY` | AI features | Gemini API key used for the customer assistant and administrator AI tools. |

Supabase-backed functionality is considered configured when both Supabase variables are present and the URL is not the example placeholder. Without them, the storefront can render, but database-backed sign-in and persistence are unavailable. AI tools are unavailable until a non-placeholder Gemini key is set.

Vite embeds variables prefixed with `VITE_` into browser-delivered code. Never put a Supabase `service_role` key, private key, or other server secret in these variables. Do not commit `.env`; it is excluded by `.gitignore`. `.env.example` is safe to commit because it contains placeholders only.

## Supabase setup

The SQL scripts are under [`supabase/`](./supabase/):

1. Create a Supabase project.
2. Open the project SQL editor.
3. Run [`schema.sql`](./supabase/schema.sql) to create the tables, functions, triggers, and policies.
4. Run [`inserts.sql`](./supabase/inserts.sql) to load the storefront seed data.
5. Add the project URL and anon/publishable key to `.env`.
6. Configure any required Supabase Auth providers in the Supabase dashboard. Google sign-in additionally requires a configured Google OAuth provider.
7. Restart the Vite server after changing environment variables.

The schema creates these application tables:

| Table | Purpose |
| --- | --- |
| `profiles` | Customer/admin profile fields and customer password hashes. |
| `user_addresses` | Saved delivery addresses. |
| `user_payment_methods` | Saved payment-method metadata. |
| `products` | Product catalog and merchandising fields. |
| `orders` | Checkout orders, order status, reviews, and return request data. |
| `support_tickets` | Customer support and repair tickets. |
| `vouchers` | Promotion codes and discount values. |
| `stores` | Experience-store locations and active status. |
| `store_settings` | Store announcement and settings fields. |
| `product_configurators` | Product configuration payloads and variants. |
| `product_rich_details` | Extended product details, specifications, features, and FAQs. |

Customer registration and password sign-in use the `customer_signup` and `customer_signin` PostgreSQL RPC functions. Supabase Auth is used for the administrator account and optional OAuth sign-in. An Auth trigger creates or updates the associated profile.

[`reset.sql`](./supabase/reset.sql) is destructive: it drops the application tables, triggers, and functions. Use it only against a disposable project or after taking an appropriate backup. After running it, reapply `schema.sql` and then `inserts.sql`.

## Application structure

```text
.
├── public/
│   ├── _redirects                 # Netlify SPA fallback
│   ├── sw.js                      # Cache-first media service worker
│   └── assets/                    # Local product, program, legal, and support media
├── src/
│   ├── App.jsx                    # Route table and shared storefront chrome
│   ├── main.jsx                   # React entry point and provider composition
│   ├── components/                # Navigation, dialogs, product UI, widgets, admin AI
│   ├── context/                   # Auth, cart, and admin/store state
│   ├── data/                      # Navigation, feature, support, filter, and page content
│   ├── hooks/                     # Shared UI hooks
│   ├── lib/
│   │   ├── aiService.js           # Gemini customer/admin AI requests
│   │   ├── dbService.js           # Supabase queries and database row mapping
│   │   └── supabase.js            # Supabase client initialization
│   ├── pages/                     # Route-level screens
│   ├── styles/                    # Global storefront and admin styles
│   └── utils/
│       └── productLookup.js       # Product and configuration resolution
├── supabase/
│   ├── schema.sql                 # Database schema and RPCs
│   ├── inserts.sql                # Seed data
│   └── reset.sql                  # Destructive schema reset
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

### State providers

[`src/main.jsx`](./src/main.jsx) composes the providers around the application:

- **`AuthProvider`** exposes the current user, sign-in/sign-up, profile updates, addresses, payment-method metadata, and email preferences.
- **`AdminProvider`** loads catalog and store-management data from Supabase, and exposes actions for orders, tickets, products, vouchers, and settings.
- **`CartProvider`** owns basket contents, quantity totals, trade-in and voucher discounts, and cart notifications.

Route-level views are in `src/pages/`. Reusable visual pieces are in `src/components/`. Static configuration and content are grouped in `src/data/`. Supabase calls and database-to-UI mapping live in `src/lib/dbService.js`.

## Routes

The application uses React Router. The primary routes are:

| Route | Screen |
| --- | --- |
| `/` and `/pk` | Storefront homepage |
| `/pk/offer/` | Offers and promotions |
| `/pk/smartphones/all-smartphones/` | Smartphone finder |
| `/pk/tvs/all-tvs/` | TV finder |
| `/pk/monitors/all-monitors/` | Monitor finder |
| `/pk/watches/all-watches/` | Watch finder |
| `/pk/audio-sound/all-audio-sound/` | Galaxy Buds/audio finder |
| `/pk/tablets/all-tablets/` | Tablet finder |
| `/pk/product/:slug` | Product details |
| `/pk/buy/:slug` | Product buying/configuration flow |
| `/pk/cart` | Basket and checkout |
| `/pk/signin`, `/pk/account/signin` | Sign-in |
| `/pk/signup`, `/pk/account/signup` | Registration |
| `/pk/profile`, `/pk/mypage` | Customer profile |
| `/pk/orders` | Orders |
| `/pk/addresses` | Saved addresses |
| `/pk/support/*` | Support hub and support routes |
| `/pk/info/privacy`, `/pk/info/legal` | Privacy and legal content |
| `/pk/trade-in`, `/pk/installment-program` | Program information |
| `/pk/offer/buy-now-pay-later` | Buy-now-pay-later information |
| `/pk/offer/samsung-extended-warranty` | Extended warranty information |
| `/pk/shop-faq/delivery-and-installations` | Delivery FAQ |
| `/pk/admin/*` | Administrator console |

Legacy and trailing-slash aliases are present for a number of routes. Unknown paths currently render the homepage rather than a dedicated 404 page. Authentication and administrator routes hide the regular storefront navigation/footer.

## Application behavior

### Product discovery

The homepage combines a hero section, feature groups, product carousels, and shared navigation/footer components. Category finder screens use local filter definitions and product metadata, while their catalog can be loaded from Supabase. Product details and buy pages resolve products through [`productLookup.js`](./src/utils/productLookup.js), including SKU/slug matching and configuration/rich-detail payloads.

### Basket and checkout

Cart items are keyed by SKU. Adding an existing SKU increases its quantity. Users can change quantities, remove items, select a configured trade-in discount, and apply an active voucher. The checkout form creates an order reference and records an order through the admin/store data context. When a signed-in user opts in, checkout can also save a delivery address to their profile.

The checkout is a storefront flow, not a payment processor integration: selecting a payment method records the selected method with the order, but this repository does not connect to a card gateway, bank, courier, or fulfillment service.

### Customer account

Customer profile state includes name, phone, saved addresses, payment method metadata, and email preferences. The remembered sign-in email and the lightweight customer session identifier are stored in browser local storage. Supabase Auth sessions are managed by the Supabase client. Google OAuth is initiated through Supabase Auth when the provider is configured.

### Support

Support content and FAQ/search data are defined locally. Submitting a support form records a support ticket through the admin context; ticket persistence requires Supabase configuration. The support screen can look up known ticket IDs and presents an informational fallback for unmatched IDs.

### Administrator console

The admin console provides views for dashboard metrics, products/SKUs, orders, customers, support tickets, promotions/CMS settings, and site route inventory. Admin operations update application state and attempt to persist changes to Supabase. Administrator access depends on the authentication/profile role logic and Supabase project configuration.

## Data and persistence

- **Product and store management data:** Supabase tables loaded by `fetchStorefrontBootstrap()` in `src/lib/dbService.js`.
- **Static page, navigation, support and filter content:** JavaScript modules in `src/data/`.
- **Cart:** persisted in browser local storage under the application cart key.
- **Customer lightweight session and remembered email:** browser local storage; do not treat these as secure credential storage.
- **Customer and administrator records:** Supabase, when configured.
- **Service worker:** caches selected local assets and image/video/font media for repeat visits. It deliberately bypasses Supabase and Google API requests and does not intercept byte-range requests.

`dbService.js` maps database snake_case fields into the camelCase objects consumed by React components. If a database-backed feature appears empty, verify that both the SQL setup and seed data have been applied and that the browser client has permission to access the relevant tables.

## AI integrations

The optional AI integrations are implemented in [`src/lib/aiService.js`](./src/lib/aiService.js):

- The storefront assistant builds a product, active voucher, store, settings, and relevant order context, then requests a JSON response from Gemini. Product recommendations are matched back to exact catalog SKUs.
- The admin copilot receives summarized store data and returns structured proposed actions. The dashboard presents those proposals for confirmation before applying supported changes.
- The support desk can request a suggested response to a ticket.

AI functionality requires `VITE_GEMINI_API_KEY`. Gemini calls are made from the browser in the current implementation, so this key is exposed in the built client. For production, proxy these requests through a trusted server-side endpoint with authentication, authorization, rate limits, and input/output validation.

## Build and deployment

The Vite production build is written to `dist/`:

```powershell
npm run build
```

### Vercel

[`vercel.json`](./vercel.json) rewrites application routes to `/index.html`, so direct navigation to React Router paths works. It also sets long-lived immutable cache headers for `/assets/*` and disables caching for `/sw.js`. Configure environment variables in the hosting provider's project settings before building/deploying.

### Netlify

[`public/_redirects`](./public/_redirects) contains the SPA fallback rule for Netlify. Set the build command to `npm run build` and the publish directory to `dist`.

For any other static host, configure a history fallback so unknown application paths serve `index.html`. Serve over HTTPS to enable service workers in production.

## Validation

Available npm scripts:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite development server. |
| `npm run build` | Create the optimized production build. |
| `npm run preview` | Preview the production build locally. |

There are currently no test, lint, or type-check scripts defined in `package.json`.

## Security and production readiness

This codebase should be treated as a storefront prototype until its deployment and database access controls have been reviewed:

- The SQL schema enables row-level security, but the included policies use broad `USING (TRUE)` / `WITH CHECK (TRUE)` rules for several account and store tables. These policies are permissive; they do not enforce the ownership/admin-only access described by production-grade access control. Replace them with least-privilege policies before connecting real customer or operational data.
- The browser uses the Supabase anon/publishable key. This key is not a secret; database security must be enforced by RLS and server-side authorization rather than by hiding the key.
- Vite-prefixed Gemini API keys are shipped to the browser. Move Gemini access behind a server-side service before production use.
- Customer account/session handling and admin role assignment require a dedicated security review before use with real accounts.
- Checkout currently records an order but does not process a payment, reserve stock, calculate shipping, or integrate with order fulfillment.
- The `reset.sql` script permanently removes application schema objects and data.

Do not use the project with real customer data until authentication, database policies, privacy/data retention, payment processing, and operational workflows have been independently reviewed and hardened.

## Troubleshooting

### Supabase features report that Supabase is not configured

Check that `.env` contains a valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then restart the Vite development server. These variables are read at build time.

### Catalog or admin screens are empty

Confirm that `schema.sql` and `inserts.sql` completed successfully in the intended Supabase project. Check the browser console and Supabase API/table permissions. A configured URL/key alone does not populate seed records.

### Gemini features are missing or fail

Confirm `VITE_GEMINI_API_KEY` is set and valid, restart/rebuild the app, and inspect browser network/console errors. Gemini quota, model access, and API restrictions are controlled by the Google project.

### Refreshing a nested route returns a host 404

Configure the static host to fall back to `/index.html`. Vercel and Netlify fallback configuration is included in this repository; other hosts need an equivalent SPA rewrite.
