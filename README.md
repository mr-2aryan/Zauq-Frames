# Zauq Frames

Storefront for **Zauq Premium Frames**: curated and custom wall frames, made in Rawalpindi.

| Part | Stack |
| --- | --- |
| `client/` | React 19, Vite 8, React Router 8, CSS Modules |
| `server/` | Node.js, Express 5, Multer (uploads), Zod (validation) |
| `admin/` | Studio admin panel: React 19, Vite 8, MUI 9 |
| Database | PostgreSQL (see [Database](#database)). Without `DATABASE_URL`, data is kept in memory, in development only |

Requires **Node.js 22.22 or newer**.

## Getting started

```bash
npm install      # installs root, client, admin and server (npm workspaces)
npm run dev      # starts the API, the website and the admin together
```

- Website: http://localhost:5173
- Admin: http://localhost:5175 (create a sign-in with `npm run create-admin -w server`)
- API: http://localhost:5000/api/health

In development, Vite proxies `/api`, `/img`, `/media` and `/uploads` to the Express server, so the client always calls relative URLs.

## Pages

The site uses the **Olive Market** design (concept D): olive `#3E4A1F`, Urbanist, rounded panels.

| Path | Page |
| --- | --- |
| `/` | Home: hero with the five categories, category cards, featured pieces (shuffled each visit), custom-frame preview, frame sizes and prices |
| `/shop`, `/collections/:collection` | Product listing with category filters, header search (`?q=`) and sort |
| `/products/:slug` | Product: gallery, size picker (one price for every size), add to cart / buy now, details tabs, related pieces |
| `/custom-frames` | Photo upload, live framed preview with drag-to-crop, size and orientation |
| `/cart` | Cart, order summary and checkout (places a real order via the API) |
| Other pages | Sizes, blog, about, craftsmanship, contact, account, help and legal pages: all paths are in `client/src/config/routes.js` |

## Products, prices and the promotion

These live in the database and are edited in the **admin**, not in the code:

- **Products and collections:** the admin's Products and Collections pages.
- **Prices, delivery fee and promotion:** the admin's Sizes & prices page. Every shop piece and every custom frame comes in all seven sizes; the sale price is what customers pay, and the struck-through list price is worked out from it. The promotion applies everywhere: product cards, the top bar, the cart and the server's order totals.

`products.catalog.js` and `frames.catalog.js` in `server/src/modules/` only fill an empty database on its first run. Changing them later doesn't change the shop. To add a size to a database that is already in use, add a step to `server/src/db/migrations.js`.

## Scripts (run from the project root)

| Command | What it does |
| --- | --- |
| `npm run dev` | API (auto-restarts on change) and the Vite dev servers for the shop and the admin |
| `npm run dev:client` / `npm run dev:server` | Start only one side |
| `npm run build` | Production builds of the shop (`client/dist`) and the admin (`admin/dist`) |
| `npm start` | Start the API. With `NODE_ENV=production` it also serves `client/dist` |
| `npm run lint` | Lint the client with oxlint |

## Environment

Everything runs in development with no `.env` file. To use a database or override defaults, copy the example files:

- `server/.env.example` → `server/.env` (port, `DATABASE_URL`, email settings, upload folder and size limit). Never commit the real `.env`
- `client/.env.example` → `client/.env.local` (dev proxy target, optional external API URL)

## Project structure

```
client/src/
  app/                App shell: router, providers
  config/             Routes, navigation, brand/contact details
  styles/             Design tokens (colours, fonts, spacing) and global CSS
  components/
    ui/               Design-system primitives: Button, Panel, Section, Price, Chip, Badge, Logo, …
    layout/           Header (top bar, sticky search bar, category row, mobile menu), Footer, WhatsAppButton
    common/           Reusable blocks: FaqList, PageMessage, TrustStrip
    icons/            SVG icon components
  context/            Frame catalogue (loaded once), cart (persisted to localStorage), toasts
  features/
    home/             Home page sections
    products/         Product cards, grid, gallery, purchase panel, shop filters, data hooks
    custom-frames/    Custom Frames page: sections, builder, hooks, copy
    cart/             Cart lines, summary, checkout form, order confirmation
  layouts/            MainLayout (header + page + footer)
  pages/              Route-level pages
  services/           API client and one module per API resource
  hooks/, utils/      Shared helpers

server/src/
  app.js              Express app (middleware, routes, error handling)
  server.js           Starts the HTTP server
  config/env.js       Environment configuration
  modules/<feature>/  routes → controller → service → repository, plus a Zod schema
  middleware/         Validation, 404 and error handlers
  db/                 Connection, numbered migrations and the first-run data
  lib/                createRepository: PostgreSQL, or memory when there is no DATABASE_URL
```

### Conventions

- **One component per folder**, each with its own `*.module.css`. Shared values come from CSS variables in `styles/tokens.css`. Don't hard-code colours.
- **Feature folders** (`features/<name>/`) hold everything a page section needs. Pages only compose them.
- **Prices come from the API** (`GET /api/frames/catalog`). The server recalculates every order total and never trusts prices sent by the client.
- Import with the `@/` alias (`@/components/ui`), which maps to `client/src`.

## API

All responses are `{ "data": … }` on success or `{ "error": { "message", "details?" } }` on failure.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| GET | `/api/frames/catalog` | Sizes with list and sale prices, promotion, orientations, delivery fee |
| GET | `/api/collections` | Collections with product counts (`/api/collections/:slug` for one) |
| GET | `/api/products` | Products. Query: `collection` (comma-separated), `q`, `sort` (`featured`, `name-asc`, `name-desc`), `featured=true`, `limit` |
| GET | `/api/products/:slug` | One product with images and related pieces |
| POST | `/api/uploads` | Upload a customer photo (`multipart/form-data`, field `photo`; JPG/PNG ≤ 20 MB; file signature checked) |
| POST | `/api/orders` | Place an order: `customer` + `items[]`. Items are `{ type: 'product', productId, sizeId, orientation, quantity }` or `{ type: 'custom-frame', photoId, sizeId, orientation, quantity, crop }`. Prices are computed by the server |
| GET | `/api/orders/:orderId` | Public order status, without contact details |
| POST | `/api/newsletter` | Subscribe an email (idempotent) |

Uploaded photos are stored in `server/uploads/` (git-ignored) and served from `/uploads/<id>`.

## Brand catalogue (PDF)

`catalogue/` holds the 12-page A4 company catalogue:

- `catalogue.html` is the source; see `DESIGN.md` for the design system.
- `images/` holds the print-resolution product photos.
- Two PDFs are built from it: `Zauq-Frames-Catalogue-2026.pdf` (A4, for email and office printing) and `Zauq-Frames-Catalogue-2026-PRINT-3mm-bleed.pdf` (for a print shop).

After editing the HTML, rebuild with:

```bash
node catalogue/build-pdf.mjs   # needs Edge or Chrome installed, and internet for Google Fonts
```

## Database

The API uses **PostgreSQL**. Set `DATABASE_URL` in `server/.env`:

- On start-up the API creates its tables and runs any new step in `server/src/db/migrations.js`. Each step runs once. Never edit a step that has run; add a new one.
- An empty database is filled with the starting products, collections, prices and blog posts.
- Without `DATABASE_URL`, data is kept in memory and lost on restart. This is for development only: in production the API won't start without a database.

Services reach the data through repository modules (`*.repository.js`), made by `server/src/lib/createRepository.js`. Uploaded photos and artwork are files on the server, never in the database.

## Adding a page

1. Create the page in `client/src/pages/` (and a `features/<name>/` folder if it has several sections).
2. Add its path to `client/src/config/routes.js`.
3. Add a route for it in `client/src/app/router.jsx`.
