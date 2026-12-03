# A&J Luxury mobile app

Android app for A&J Luxury, where customers buy and consign luxury items. Built with Expo
(React Native). Shopify provides the products and orders; Supabase provides the app-only features.

This is the project foundation: navigation, theme, data layer, database and auth are in place,
and every screen is a placeholder for now. Architecture and rules are in [CLAUDE.md](CLAUDE.md).

## Requirements

- Node.js 20 or later and npm
- An [Expo account](https://expo.dev/signup) for EAS builds
- An Android phone or emulator
- Optional, for a local Supabase: [Docker Desktop](https://docs.docker.com/desktop/)

## 1. Install

```bash
npm install
cp .env.example .env
```

The defaults in `.env` use the **mock catalog**, so you can run the app without any Shopify access.

## 2. Run with the mock catalog

The app uses native modules (Shopify Checkout Kit), so it runs in a **development build**,
not in Expo Go.

1. Build and install the dev client once (or again whenever native packages change):

   ```bash
   npx eas-cli@latest login
   npx eas-cli@latest init          # first time only: links the project, prints the project id
   npm run build:dev                # EAS builds a dev-client APK; install it on the phone
   ```

   If you have Android Studio, `npm run android` builds and installs it locally instead.

2. Start Metro and open the app on the phone:

   ```bash
   npm start
   ```

3. Tap **Browse as a guest**. Home lists three mock items and links to every route.
   **Shop → Collection: Bags** lists the mock bags, and each one opens its product page.

`npm run start:go` opens the app in Expo Go. Everything except Checkout Kit works there.

### Switching to Shopify later

You only change env vars, not code:

```
EXPO_PUBLIC_CATALOG_SOURCE=shopify
EXPO_PUBLIC_SHOPIFY_STORE_DOMAIN=<store>.myshopify.com
EXPO_PUBLIC_SHOPIFY_STOREFRONT_TOKEN=<public token from the Shopify Headless channel>
EXPO_PUBLIC_SHOPIFY_API_VERSION=2026-10
```

## 3. Supabase

### Local (needs Docker)

```bash
npx supabase@latest start        # prints the API URL and publishable key
npx supabase@latest db reset     # applies supabase/migrations and supabase/seed.sql
```

Put the printed URL and key in `.env` as `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY`.
On a phone, use your computer's LAN IP instead of `127.0.0.1`.

- Phone login test: number `0917 000 0000` with code `123456` (`test_otp` in `supabase/config.jsonc`).
- Studio (http://127.0.0.1:54323) shows the tables. To make a staff user, set their
  `profiles.role` to `staff`.

### Hosted project

1. Create a project at https://supabase.com (region: Singapore is closest to PH).
2. Link and push the schema:

   ```bash
   npx supabase@latest login
   npx supabase@latest link --project-ref <project-ref>
   npx supabase@latest db push
   ```

3. In the dashboard, open **Authentication → Providers**:
   - Email: keep **Confirm email** on.
   - Phone: turn it on and enter the SMS provider details (Twilio, MessageBird, Vonage or Textlocal).
     Choosing the provider is a client decision.
4. In **Authentication → URL Configuration**, add `ajluxury://**` to the redirect URLs.
5. Make the first staff user: sign up in the app, then in the **Table Editor** set that user's
   `profiles.role` to `staff`.

### Shopify webhook function

```bash
cp supabase/functions/.env.example supabase/functions/.env   # add SHOPIFY_WEBHOOK_SECRET
npx supabase@latest secrets set --env-file supabase/functions/.env
npx supabase@latest functions deploy shopify-webhook
```

In Shopify admin, go to **Settings → Notifications → Webhooks** and create webhooks for
`products/update`, `inventory_levels/update` and `orders/create` (format JSON). Set the URL to
`https://<project-ref>.supabase.co/functions/v1/shopify-webhook`. The function rejects requests
without a valid Shopify signature (401), and for now it only logs them.

## 4. Build the APK (EAS)

Set the build's variables once per EAS environment (`preview` for the APK, `production` for release):

```bash
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_CATALOG_SOURCE --value mock --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value https://<ref>.supabase.co --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_KEY --value <publishable key> --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EAS_PROJECT_ID --value <project id> --visibility plaintext
```

Do the same for the Shopify variables once you have them. `.env` isn't uploaded to EAS: it's
gitignored.

| Command                                                        | Output                                                                       |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `npm run build:apk`                                            | Preview **APK** (internal distribution). Install it from the link EAS prints |
| `npm run build:prod`                                           | Production **AAB** for the Play Store                                        |
| `npx eas-cli@latest build -p android --profile production-apk` | Production-config **APK**, if the client installs outside the Play Store     |
| `npm run build:dev`                                            | Development client APK                                                       |

## Checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm run doctor
```

## Project layout

See the folder map in [CLAUDE.md](CLAUDE.md#folder-map).
