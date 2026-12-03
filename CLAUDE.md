# A&J Luxury mobile app

Android app (delivered as an APK) for A&J Luxury, a luxury resale store in the Philippines.
Customers buy and consign items. Staff manage tickets, live selling and reports in a staff-only area.

The screens, flows and look come from the clickable prototype:
https://github.com/markdaniel0702/aj-luxury-prototype (`prototype4-update1/index.html` + `shared/`).
Keep the prototype in a separate folder. Don't copy its files, real A&J photos or real items into this repo.

## The one rule

**Catalog and orders = Shopify. Never duplicate them into Supabase.**

- Products, collections, stock, carts, checkout and orders live in Shopify. The website
  aandjluxury.com runs on Shopify, and the app must show the same data.
- Supabase tables may store **references only**: `shopify_product_id`, `shopify_variant_id`,
  `product_ref`, `shopify_ref`. Never store product titles, descriptions, images, stock or order
  copies. The only exception is the price agreed for a layaway (`layaway_plans.agreed_price`).
- Don't add a products, orders or inventory table. Don't sync catalog data into Postgres. The
  `shopify-webhook` function may trigger app-only side effects (notifications), and nothing else.

## Architecture

| Concern        | Where                                                                                                           |
| -------------- | --------------------------------------------------------------------------------------------------------------- |
| App            | Expo SDK 58, React Native 0.88 (New Architecture), TypeScript strict, Expo Router (file-based, `src/app/`)      |
| Catalog + cart | Shopify Storefront API (GraphQL) via Apollo Client, behind the `CatalogProvider` interface (`src/lib/shopify/`) |
| Checkout       | Shopify Checkout Kit v4, `@shopify/checkout-kit-react-native` (native module: needs a dev build, not Expo Go)   |
| App-only data  | Supabase: Auth (email+password, phone OTP), Postgres + RLS, Storage, Realtime, Edge Functions (Deno)            |
| Server state   | TanStack Query (Supabase data, and catalog calls through `catalog.*`)                                           |
| Local state    | Zustand + AsyncStorage: cart id, saved item ids, theme, guest flag                                              |
| Native extras  | expo-notifications, expo-image-picker, react-native-webview (Facebook reels / live embeds)                      |
| Builds         | EAS Build: `development` (dev client APK), `apk` (preview APK), `production` (AAB), `production-apk`            |

No custom servers. The client won't maintain the app after handover, so use managed services only
(Shopify, Supabase, EAS).

### Catalog layer (`src/lib/shopify/`)

- `types.ts` holds the app's own `Product`, `Collection`, `Cart` types and the `CatalogProvider`
  interface: `listProducts`, `getProduct(handle)`, `search`, `collections`, `createCart`,
  `addToCart`, `getCart`, `getCheckoutUrl`.
- `mockCatalog.ts` + `mockData.ts` hold 24 invented items from the prototype's sample list, with
  no images (screens show a placeholder) and in-memory carts. Checkout URL is `null`.
- `shopifyCatalog.ts` + `queries.ts` hold the real Storefront queries (`@inContext(country: PH)`).
  Resale details come from product metafields `custom.{condition,inclusions,flaws,color,material,size}`.
  Confirm these keys with the client.
- `catalog.ts` exports the single `catalog` instance, chosen by `EXPO_PUBLIC_CATALOG_SOURCE`.
  Screens import `catalog` and never import Apollo or the mock directly.
- Apollo runs `network-only` by default because TanStack Query is the cache for catalog calls.
- Routes use the product **handle**: `/p/[id]`, where `id` is the handle.
- Checkout: `const url = await catalog.getCheckoutUrl(cartId); if (url) shopifyCheckout.present(url)`
  (`checkout.ts`).

### Supabase (`supabase/`, `src/lib/supabase/`)

- Tables: `profiles` (role `customer|staff`), `consignments` + `consignment_status_history`,
  `layaway_plans`, `viewings`, `tickets` + `ticket_messages`, `faq_entries`,
  `live_sessions` + `live_claims`, `push_tokens`, `notifications`.
  Every table has `created_at` / `updated_at`, with an `updated_at` trigger.
- RLS is on everywhere. Customers see only their own rows. Staff (`public.is_staff()`) see and change all.
- RLS can't restrict columns, so a BEFORE UPDATE trigger `public.protect_columns(...)` raises
  when a non-staff user changes ownership, status or Shopify reference columns. Staff, the
  `service_role` key and direct DB sessions bypass it (`public.is_privileged()`). INSERT policies pin
  the initial status (`submitted` / `requested` / `open`). Customers can edit consignments, layaways
  and viewings only while they are still in that first status.
- Live claims: clients never insert. They call the RPC `claim_item(session_id, product_ref)`, which
  locks the session row and assigns the next `claim_number`. The unique constraint
  `(session_id, product_ref, user_id)` stops double claims.
- Storage bucket `consignment-photos` is private, with paths `<user_id>/<consignment_id>/<file>`.
- Realtime is enabled for `live_sessions`, `live_claims`, `notifications` and `ticket_messages`.
- `src/lib/supabase/database.types.ts` is **hand-written** to match the migration. Regenerate it with
  `npm run sb:types` (needs the local stack) after any schema change.
- Edge Function `shopify-webhook`: `verify_jwt = false` in `config.jsonc`. It checks
  `X-Shopify-Hmac-Sha256` over the raw body with a constant-time compare, returns 401 on mismatch,
  and logs `products/update`, `inventory_levels/update` and `orders/create` (ids only, no PII).
- Supabase CLI config is `supabase/config.jsonc`. The current CLI generates JSONC, not TOML.

### Auth and route guards

- `src/features/auth/AuthProvider.tsx` tracks `status: loading | signedOut | guest | signedIn`, the
  `profile` row and `isStaff`.
- The guards in `src/features/auth/guards.ts` are used with `Stack.Protected` / `Drawer.Protected`:
  - `(auth)`: signed out or guest
  - `(app)`: guests and customers. Screens that need an account are wrapped in `Protected` with `redirectTo="/login"`
  - `(admin)`: `profiles.role = 'staff'` only. Staff stay in this area.
- Route guards are UX only. **RLS is the security boundary.**
- Staff accounts: an existing staff member, or the Supabase dashboard, sets `profiles.role = 'staff'`.
  Sign-up always creates `customer`.

## Folder map

```
src/app/                 Expo Router routes (every file is a screen; _layout = navigator)
  _layout.tsx            providers + root Stack with Protected groups
  index.tsx              redirect to /welcome, /home or /dashboard
  (auth)/                welcome, login, join, verify, forgot, admin-login
  (app)/_layout.tsx      customer Stack (detail screens)
  (app)/(menu)/          customer Drawer: home, shop, cart, saved, activity, notifications,
                         consign, live, reels, facebook, support, faqs, authenticity, contact, settings
  (app)/...              shop/search, shop/brands, shop/brand/[name], shop/collection/[handle],
                         p/[id], inquire/[id], activity/[id], discover, consignform, layaway,
                         viewing, support/new, ticket/[id], info/[slug]
  (admin)/(menu)/        staff Drawer: dashboard, tickets, reports, live-selling, embeds, team
  (admin)/tickets/[id]   staff ticket thread
src/components/          shared UI (Text, Button, TextField, Screen, PlaceholderScreen, ...)
src/config/env.ts        typed EXPO_PUBLIC_* access
src/features/auth/       AuthProvider, guards, guest store, PH phone normalizer
src/lib/shopify/         CatalogProvider + mock + Shopify + Checkout Kit
src/lib/supabase/        client, database types, helpers (unwrap, queryKeys)
src/stores/              zustand stores (cart id, saved ids, theme)
src/theme/               tokens from the prototype CSS variables, Poppins fonts, ThemeProvider
supabase/                config.jsonc, migrations/, seed.sql, functions/shopify-webhook
```

Route names mirror the prototype hash routes (`#/consignform` → `/consignform`). Admin routes are
renamed to avoid URL clashes, because route groups don't appear in URLs: `#/alive` → `/live-selling`,
`#/atickets` → `/tickets`.

## Commands

```bash
npm install
npx expo install <pkg>      # ALWAYS use this to add Expo/RN packages (SDK-compatible versions)
npm start                   # Metro for the dev client (expo start --dev-client)
npm run start:go            # Expo Go (no Checkout Kit, so Checkout won't work there)
npm run typecheck           # tsc --noEmit (strict)
npm run lint                # expo lint (ESLint + eslint-config-prettier)
npm run format              # prettier --write .
npm run doctor              # expo-doctor
npm run build:dev           # EAS dev-client APK
npm run build:apk           # EAS preview APK
npm run build:prod          # EAS production AAB (Play Store)
npx supabase@latest start   # local Supabase (needs Docker)
npx supabase@latest db reset   # re-apply migrations + seed locally
npm run sb:types            # regenerate src/lib/supabase/database.types.ts
npx supabase@latest functions serve shopify-webhook --env-file supabase/functions/.env
```

Before saying a task is done, run `npm run typecheck` and `npm run lint`.

## Environment variables

App (`.env` locally, EAS environment variables for builds). Anything named `EXPO_PUBLIC_*` is
bundled into the APK, so public values only:

| Variable                               | Purpose                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------- |
| `EXPO_PUBLIC_CATALOG_SOURCE`           | `mock` (default) or `shopify`                                               |
| `EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN`     | `xxx.myshopify.com`                                                         |
| `EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN` | **public** Storefront token from the Headless channel                       |
| `EXPO_PUBLIC_SHOPIFY_API_VERSION`      | e.g. `2026-10`                                                              |
| `EXPO_PUBLIC_SUPABASE_URL`             | project URL                                                                 |
| `EXPO_PUBLIC_SUPABASE_KEY`             | publishable / anon key (**never** the service_role / secret key)            |
| `EAS_PROJECT_ID`, `EAS_OWNER`          | build-time only (app.config.ts), needed for push tokens                     |
| `APP_VARIANT`                          | `development` gives a separate app id and name (set by the EAS dev profile) |

Edge Function secrets (`supabase/functions/.env` locally, `supabase secrets set` when hosted):

| Variable                 | Purpose                        |
| ------------------------ | ------------------------------ |
| `SHOPIFY_WEBHOOK_SECRET` | Shopify webhook signing secret |

Never commit real keys. `.env` files are gitignored and only the `.env.example` files are tracked.

## Conventions

- Expo changes every SDK. Read the versioned docs (https://docs.expo.dev/versions/v58.0.0/) before
  using an Expo/EAS/RN API, and don't trust memory.
- `android/` and `ios/` are generated (CNG). Don't create or edit them. Configure native behaviour in
  `app.config.ts` and config plugins.
- Use only the approved packages. Ask before adding a dependency.
- Use theme tokens from `useAppTheme()`. Don't hard-code colours. The prototype is square-edged
  (no border radius).
- Placeholder screens use `PlaceholderScreen`. Replace them one feature at a time.
