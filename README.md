# TiendaOnlineHLG

React + TypeScript storefront and private operations dashboard, built with Vite and Bun. Supabase provides PostgreSQL, Auth, Row Level Security, and the account administration Edge Function.

## Local setup

1. Install dependencies with `bun install`.
2. Copy `.env.example` to `.env.local` and set the Supabase URL and publishable key.
3. Start the app with `bun run dev`.

## Production

`bun run build` creates the static site in `dist/`. Vercel is configured to build with Bun and route application paths to the SPA entry point.

The private admin login is at `/yuli/admin/`. The initial protected administrator uses the username `mrdevil`; its password was supplied during setup. Account administration is handled server-side by the `account-manager` Edge Function. The service role key is never bundled in the storefront.

## Supabase

Project reference: `wiixrnoedsuvpwtnksdt` (US East). The database contains categories, products, promotions, store settings, and user profiles with RLS policies. The initial store sample data is already seeded.

The browser uses only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never add the service role key to a `VITE_` variable or client-side source.

## Source layout

- `src/components/layout`: shared storefront chrome.
- `src/components/sections`: storefront content sections.
- `src/components/ui`: reusable storefront dialogs, drawers, and notifications.
- `src/pages/admin`: authenticated admin dashboard and CRUD forms.
- `src/lib`: Supabase client and generated database types.
- `src/hooks`: data hooks.
- `src/types`: domain models.
- `supabase/functions`: trusted Edge Functions.
