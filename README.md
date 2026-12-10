# Meridian

An operations console for products, orders, clients and posts. React, TypeScript and Vite, with every number on the overview computed from the records in the tables below it.

Live: https://youse7abib.github.io/dashboard-react/

## What is in here

**Overview.** Revenue, order count, active clients and average order value for the last 30 days, each with the change against the previous 30 days. A twelve month revenue chart, a breakdown of order status, revenue by product category and the five products with the highest paid revenue. The six most recent orders sit underneath.

**Products.** Full CRUD on a product catalogue. Price, taxes, ads and discount roll into a total per unit that updates as you type. Stock at or below fifteen units is flagged. Each row also shows units sold and revenue, both summed from the orders table. Search, category filter, sortable columns, page size of eight and multi-select delete.

**Orders.** Every order keeps the unit price it was created at, so editing a product later does not rewrite history. Status can be pending, paid or refunded and is changed inline. Only paid orders count towards revenue. Search, status filter, sorting, pagination and multi-select delete.

**Clients.** Contact details plus the numbers that matter: order count and lifetime value, both derived from orders. Search, active/inactive filter, sorting by lifetime value, CRUD and multi-select delete.

**Posts.** Draft, published and archived posts with tags, author, views and last edit time. Search across titles, bodies and tags, status filter, sorting, CRUD and multi-select delete.

**Settings.** Profile, theme (dark and light), table density, JSON export and import, reset to the sample workspace, and the password used to sign in.

## Stack

- React 19 with TypeScript, bundled by Vite
- React Router for the six routes
- Recharts for the area, bar and donut charts
- lucide-react for icons
- No UI framework and no CSS-in-JS: one stylesheet built on CSS custom properties, so both themes share the same tokens

## Running it

```bash
npm install
npm run dev
```

Sign in with `admin` / `admin`, then change the password in Settings if you want a different one.

```bash
npm run build     # type check, then bundle to dist
npm run preview   # serve the production build
```

## How the data works

There is no server. The workspace is seeded on first load with a sample catalogue, twenty clients, twelve posts and 148 orders spread across the last twelve months, then persisted to `localStorage` under `meridian.data.v1`. Every edit writes back to the same key, so a reload keeps your changes. Settings can export the whole workspace as JSON, import it back, or reset to the seed.

Because the store is local, the sign-in screen is a gate for the demo rather than a real authentication system: the password is stored in this browser only. Nothing leaves the device.

## Deploying

The site is built with `base: '/dashboard-react/'` in `vite.config.ts`, which matches the GitHub Pages project path. The built files are published from the `gh-pages` branch, with a copy of `index.html` as `404.html` so deep links such as `/dashboard-react/products` resolve to the app instead of a Pages error page.

## Identity and sharing

`public/` holds the icon set: `favicon.svg` (the mark on the accent tile), `favicon.ico` with 16, 32 and 48 px layers, `favicon-16.png` and `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` with the mark inside the maskable safe area, and `site.webmanifest` for an installed app. `og.png` is the 1200x630 share image used by the Open Graph and Twitter tags in `index.html`.

Both are generated rather than hand-drawn:

```bash
npm run assets -- --shot path/to/overview.png   # icons, then the share image around that screenshot
```

Each route sets its own title, description and Open Graph tags through `usePageMeta` (`src/lib/page-meta.ts`) with the copy in `src/components/layout/nav.ts`, so a link to `/products` previews as products rather than as the overview. The theme colour meta tag follows the selected theme.
