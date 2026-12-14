# Kimberly Fashion
A React, Vite and Tailwind storefront for a Lusaka women's clothing and shoe boutique. The current catalogue and checkout are a demo.

## Run locally
Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Build and run the production output locally:

```sh
npm test
npm run build
npm start
```

## Routes and catalogue
- `/store` loads the catalogue from `public/data/catalog.json` at runtime. New In, Clothing and Shoes are views of the same catalogue, for example `/store?collection=shoes`.
- `/store/:slug` displays any valid catalogue item using one product template. Add a record and image to the catalogue instead of writing a new page. `/store?item=:slug` also works on static hosts without a rewrite. Old product and collection URLs are still accepted by the app.
- Home, search, saved items, bag, both checkout steps, confirmation, demo orders, About, care, size guide, delivery, returns and contact remain separate routes. Search is at the top right on desktop and phones. On phones use Home, Store, Saved and Bag in the bottom navigation.
- The build emits convenience shells for fixed routes, never one file per product. The included Node server supports direct dynamic URLs and refreshing them. A static host should use an HTML history fallback to `index.html` for clean product URLs; no change is needed for the query-based product URL.

## Demo and launch
Photos, inventory, prices and measurements are sample data. Checkout sends no orders, personal data or payments. The bag, saved items and last five demo receipts are stored in the current browser. Confirm real stock, seller contact, sizing, fulfilment and returns before selling. If hosting this private demo, require sign-in; noindex doesn't provide access control. Do not put private catalogue or customer data in this public repository.

The SVG wordmark uses the Soft Signature design. DM Sans and Cormorant Garamond are distributed with their Open Font Licenses in `public/media/`.

## Mobile money and tracking
The default is demo mode. The server supports the [Flutterwave Zambia mobile-money charge](https://developer.flutterwave.com/api/charge/zambia-mobile-money) in **sandbox only**. It keeps all provider credentials on the server; there is no card option or card-data form.

1. Set `FLW_TEST_SECRET_KEY` on the server using your Flutterwave **test** key. Live keys are rejected. Never paste keys into chat, expose them as `VITE_*`, or commit them.
2. Run `npm run build` followed by `npm start`. The payment API runs on the Node server; a static-only host and the Vite development server keep the safe demo path. Use official sandbox test details, not a customer’s real information.
3. If registering a sandbox webhook, set a matching `FLW_WEBHOOK_SECRET` and point Flutterwave at the server’s HTTPS `/api/mobile-money/webhook` URL. Track Order can also recheck a pending order manually. Store records on a private persistent volume via `STORE_DATA_DIR` (default: `.kimberly-orders/`); these test records are not a production order system.
4. The API computes the amount from the catalogue, only initiates ZMW mobile-money requests, and checks status, amount, currency, method and unique reference with Flutterwave before marking the test paid. The store does not dispatch orders. Real stock, order fulfilment, merchant account and a live-payment release are separate steps.
