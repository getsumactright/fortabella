# Stripe checkout for fortabellashop.com

How a sale works:

1. The shopper fills the cart on the site.
2. Checkout sends the cart (sticker ids, EN/ES versions, quantities) to a small Cloudflare Worker, `worker.js`.
3. The Worker looks up each sticker's price in Stripe and opens a Stripe Checkout page. Stripe collects the address, shipping and payment.
4. Stripe sends the shopper back to `thanks.html`, which empties the cart.
5. The order appears in the client's Stripe Dashboard under Payments, with the shipping address.

Prices are never taken from the browser. Each sticker version has a Stripe Price tagged with a lookup key, `fortabella:<id>` or `fortabella:<id>:<en|es>`. `tools/stripe-sync.mjs` creates those prices from `shared/data/catalog.js`, so prices are only ever edited in the catalog.

Stripe can't translate product names, so each version also has a Spanish-labelled twin at the same price: lookup key `…@es`, product id `…__es`, with the Spanish name and description from the catalog. When the shopper's site is in Spanish, the Worker uses the twin, so Stripe's Spanish checkout page and the order show Spanish text. If a twin is missing, it falls back to the English-labelled price.

Do everything in **test mode** first. Test mode moves no money.

## 1. Access to the client's Stripe account

The client does this; no one shares a password:

1. In the Dashboard, go to **Settings → Team and security → Invite** and invite the developer as a **Developer** (or Administrator).
2. In test mode, go to **Developers → API keys** and copy the **test secret key** (`sk_test_…`). Only the sync script uses it, and it is run from a laptop.
3. Create a **restricted test key** (`rk_test_…`) for the Worker:
   - **Checkout Sessions:** Write
   - **Prices:** Read
   - **Products:** Read

   Never paste a key into the site's files or into chat.

## 2. Stripe settings (Dashboard, test mode)

- **Branding** (Settings → Branding): logo, rose `#9e0f35`, gold `#f2b51c`. Checkout uses these.
- **Public details** (Settings → Business → Public details): business name, support email, statement descriptor.
- **Email receipts** (Settings → Customer emails): turn on **Successful payments**. The thank-you page tells shoppers a receipt is on its way.
- **Shipping** is not set up here. The amounts live in `catalog.js` (`shipping.flat`, `shipping.freeOver`), and the sync script in step 3 creates the matching Stripe shipping rates.
- **Tax** (optional): set up Stripe Tax if the client collects sales tax.

## 3. Create the products and prices

From the project folder, with the test secret key:

```bash
STRIPE_SECRET_KEY=sk_test_… node tools/stripe-sync.mjs
```

That run is a dry run: it prints the plan and changes nothing. Then run it with `--apply` to make the changes:

```bash
STRIPE_SECRET_KEY=sk_test_… node tools/stripe-sync.mjs --apply
```

It creates one product and one price per version, each with a Spanish-labelled twin (18 in all):
- four singles, three of which have EN and ES versions;
- the Starter Pack, in EN and ES.

In reports, the same sticker can appear under its English-labelled and Spanish-labelled product names; `metadata.catalog_id` and `metadata.version` are the same on both.

Product images point at fortabellashop.com.

Re-run it whenever a price, name or sticker changes in `catalog.js`. A changed price gets a new Stripe Price and the old one is archived. `--prune` archives products that were removed from the catalog.

It also creates the shipping rates from `catalog.js`: a flat rate, "Shipping · Envío", and, when `freeOver` is above 0, a $0 rate, "Free shipping · Envío gratis". When an amount changes it creates a new rate and archives the old one. At the end it prints three lines:

```
  SHIPPING_RATE_ID = "shr_…"
  FREE_SHIPPING_RATE_ID = "shr_…"
  FREE_SHIPPING_OVER = "2000"
```

Copy them into `wrangler.toml` under `[vars]` and deploy the Worker again (step 4). The Worker charges the flat rate, or the free rate once the sticker subtotal, priced by Stripe, reaches `FREE_SHIPPING_OVER` cents. The cart on the site reads the same `catalog.js` amounts to show how much more is needed for free shipping.

## 4. Deploy the Worker

**Option A, with the command line** (from this `stripe/` folder):

```bash
npx wrangler login
```

```bash
npx wrangler deploy
```

```bash
npx wrangler secret put STRIPE_SECRET_KEY
```

The last command asks you to paste the `rk_test_…` key. `wrangler.toml` serves the Worker at `checkout.fortabellashop.com`, and Cloudflare adds that DNS record itself; the site's own GitHub records are untouched. After the shipping settings from step 3 are in `wrangler.toml`, run `npx wrangler deploy` again.

**Option B, in the Cloudflare dashboard:**

1. Go to **Workers & Pages → Create → Worker**, name it `fortabella-checkout`, and deploy the starter.
2. Choose **Edit code**, replace the starter with the contents of `worker.js`, and deploy.
3. Under **Settings → Variables and Secrets**:
   - Add `STRIPE_SECRET_KEY` as a **Secret**, holding the `rk_test_…` key.
   - Add the plain-text variables listed in `wrangler.toml`: `ALLOWED_ORIGINS`, `SHIP_COUNTRIES`, `SHIPPING_RATE_ID`, `FREE_SHIPPING_RATE_ID`, `FREE_SHIPPING_OVER`, `AUTOMATIC_TAX` and `ALLOW_PROMOTION_CODES`.
4. Under **Settings → Domains & Routes → Add → Custom domain**, add `checkout.fortabellashop.com`.

| Variable | Meaning | Default |
|---|---|---|
| `STRIPE_SECRET_KEY` | secret: the restricted key | — |
| `ALLOWED_ORIGINS` | sites allowed to start a checkout | `https://fortabellashop.com,https://www.fortabellashop.com` |
| `SHIP_COUNTRIES` | countries Stripe accepts addresses from | `US` |
| `SHIPPING_RATE_ID` | the flat shipping rate (`shr_…`), printed by the sync | none: no shipping charged |
| `FREE_SHIPPING_RATE_ID` | the $0 shipping rate (`shr_…`), printed by the sync | none |
| `FREE_SHIPPING_OVER` | free shipping from this sticker subtotal, in cents | `0`: never free |
| `AUTOMATIC_TAX` | `true` to add sales tax with Stripe Tax | `false` |
| `ALLOW_PROMOTION_CODES` | `true` to show a promo code box | `false` |

## 5. Switch the site on

1. In `shared/data/catalog.js`, set:
   ```js
   checkoutApi: "https://checkout.fortabellashop.com/checkout",
   ```
2. Bump the `?v=` number on the four root pages: index, shop, product and thanks.
3. Push to `main`.

While `checkoutApi` is empty, the cart shows the "checkout opens when the shop launches" note instead.

## 6. Test a purchase

On fortabellashop.com:
1. Add stickers in both versions and the pack.
2. Choose **Checkout** and pay with Stripe's test card `4242 4242 4242 4242`, any future date and any CVC.
3. Check that:
   - the thank-you page appears and the cart is empty;
   - the payment shows in the Dashboard's test-mode Payments with the right items, versions, shipping and address;
   - shipping is the flat rate below the free-shipping amount and $0 at or above it;
   - the test receipt email arrived;
   - Spanish works: switch the site to ES first and the Checkout page appears in Spanish, with the Spanish pack names and descriptions;
   - cancelling works: Stripe's back arrow returns to the shop with the cart reopened.

## 7. Go live

1. Confirm the final prices with the client, update `catalog.js`, and push.
2. Run the sync with the **live** secret key:
   ```bash
   STRIPE_SECRET_KEY=sk_live_… node tools/stripe-sync.mjs --live --apply
   ```
3. That live run also creates the live shipping rates, which have different ids from the test ones. Copy the three shipping lines it prints into `wrangler.toml` and deploy the Worker again.
4. Replace the Worker's `STRIPE_SECRET_KEY` with a live restricted key (`rk_live_…`) that has the same three permissions.
5. Make one real low-value purchase, then refund it from the Dashboard.
6. When the client is ready to be found, remove `<meta name="robots" content="noindex">` from the pages.

## Local testing

For local tests, add `http://localhost:8850` to `ALLOWED_ORIGINS` on a test Worker, and point `checkoutApi` at it while serving the site with `python3 -m http.server 8850`. Never leave a localhost origin on the live Worker.
