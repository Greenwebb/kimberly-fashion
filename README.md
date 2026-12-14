# Kimberly Fashion
A private, responsive storefront preview for a Lusaka women's clothing and shoe boutique, built with React, Vite and Tailwind CSS.

## Run locally
Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

For release checks:
```sh
npm test
npm run build
npm run preview
```

## Pages
The main storefront, New In, Clothing, Shoes, Search, each product, Saved, Bag, two checkout steps, confirmation, order history, About and the customer-care pages all have their own URLs. The build writes a separate HTML document to each route, so direct links and reloads work on a static host without a catch-all rewrite.

## Self-test
1. Browse New In, Clothing or Shoes. Search for “black slingbacks”, sort or clear the search.
2. Open an item, check the size guide and open a suggested pairing. Save an item and reload to check it stays saved.
3. Pick a size and change the bag quantity. Try Lusaka delivery or pickup, review the subtotal, and complete a **demo** order.
4. Open Demo orders in Customer care. Expand the browser-local receipt; clear the test history when done.

## Vercel
If deploying, use a Git-linked Vite project, install with `npm ci` and publish `dist`. The checked-in Vercel build runs tests before the bundle. Keep **All Deployments** authentication on for the private demo; robots directives do not protect access. No environment variables are required.

## Before launch
All products, prices and generated photos are illustrative; replace them with actual stock and supplier measurements. Confirm the official support channel, seller identity, fees, pickup hours and returns process. This demo has no order submission, live inventory, payment, login, or personal-data fields. The bag, saved items and five most recent demo receipts stay in the current browser.

Product and editorial photos are illustrative, not inventory. The Kimberly SVG uses the Soft Signature design. DM Sans and Cormorant Garamond assets have Open Font Licenses in `public/media/`.
