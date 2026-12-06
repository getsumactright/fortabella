# Fortabella

Latina-owned, bilingual (EN/ES) sticker shop for women who love fitness. Motto: "Strength is
beauty / La fortaleza es belleza". Instagram @fortabellashop. Live at
https://fortabellashop.com.

The site is one design, **Flor Fuerte**: the logo's own crimson rose on fields of rose, with
Gloock headings and Figtree text. It is the client's pick (2026-11-30) and has been through two
/impeccable critique-and-fix rounds (reports in `.impeccable/critique/`). Product brief:
`PRODUCT.md`. Design system: `DESIGN.md`. The earlier pitch designs are gone from the site; the
git tag `pitch-demos` keeps them for reference only. Don't build from them.

## Layout

- **Pages (the live site):** `index.html` (home), `shop.html` (filters, `?cat=`), `product.html?id=<id>` and `thanks.html` (where Stripe returns paid orders; it empties the cart).
- **`4-flor-fuerte/`:**
  - `theme.css` sets the tokens and the whole look.
  - Redirect stubs send old `/4-flor-fuerte/*.html` links to the root pages.
- **`shared/data/catalog.js`:** the one file to edit for stickers, EN/ES versions, packs, categories, prices and shipping amounts. `checkoutApi` (the checkout Worker's address) goes here at launch.
- **`shared/js/store.js`:** the engine. It covers:
  - header, footer and cart dialog injection;
  - EN/ES strings;
  - grids, shop and product page;
  - the cart, stored under the localStorage key `fortabella:cart:flor` (from `data-demo="flor"` on `<body>`);
  - the fallback sticker SVG renderer.
- **`shared/css/core.css`:** structure only. Colours and look come from `theme.css`.
- **`shared/products/*.webp`:** the client's sticker art, one file per language version.
- **`shared/brand/`:**
  - Used on the site:
    - `wordmark-720.webp`: the header logo, made from the client's wide wordmark (lettering over roses).
    - `logo-mark.webp`: the hero and footer. It has no tagline; the motto is live text so it reads on rose and black.
    - `rose.webp`: the logo's rose with the black backing keyed out. It sits in the hero and, faintly, behind the product image.
    - `favicon-64.png`.
  - Kept as brand assets but unused: `logo-full.png`, `logo-mark-720.webp`, `logo-lockup.webp` (includes the logo's own tagline; cream grounds only) and `rose-small.webp`.
- **`stripe/`:** the Stripe checkout. `worker.js` is a Cloudflare Worker that turns the cart into a Stripe Checkout page; `wrangler.toml` holds its settings; `README.md` is the setup, test and go-live guide.
- **`tools/stripe-sync.mjs`:** creates and updates the Stripe products, prices and shipping rates from `catalog.js`. Dry run by default; `--apply` writes.
- **`tools/fullcap.mjs`:** full-page review captures via headless Chrome: `node tools/fullcap.mjs <url> <out.png> [w] [h]`.
- **Design docs:** `DESIGN.md` and `.impeccable/design.json` hold the Flor Fuerte design system. `.impeccable/config.json` holds the design-checker ignores.

Static HTML, no build step. Preview: `python3 -m http.server 8850` from this folder, or the
`fortabella` entry in `.claude/launch.json`. Pages need a server (query strings, localStorage).

## Rules

- **Stickers are the client's real designs.** The originals are in `source/client/`, which is not in git.
  - A bilingual design is one product with `versions` (en/es). The product page has a version picker, and cart lines store the version.
  - A product without an image falls back to the drawn SVG `art` renderer.
- **Prices and copy:** $4.50 per single and $15 for the Starter Pack, plus the sizes, finishes, descriptions and trust lines in `catalog.js`, were confirmed by the client for launch (2026-12-03). Fortabella Signature (the logo sticker, $4.50, 3 x 2 in) was added on the client's word on 2026-12-05. Change them only on the client's word. No invented reviews, customer counts, shipping promises or press.
- **Spanish copy:** the Spanish versions of the client's homepage copy are our translation, approved by the client (2026-12-03).
- **Checkout is Stripe, LIVE since 2026-12-03: it charges real cards.** The Worker holds a restricted live key and `wrangler.toml` the live shipping rate ids. Test changes against a test Worker, not the live one (see `stripe/README.md`). The cart sends `{lang, items:[{id, v, qty}]}` to the Worker, which prices each line from Stripe by lookup key (`fortabella:<id>[:<v>]`) and returns a Stripe Checkout URL. Spanish checkouts use each price's Spanish-labelled twin (`…@es`, same amount) so Stripe's page shows Spanish names and descriptions. If `checkoutApi` is emptied, Checkout shows the "checkout opens when the shop launches" note instead. `stripe/README.md` covers setup, testing and going live.
  - Prices charged come from Stripe, never the browser. After changing a price or sticker in `catalog.js`, run `tools/stripe-sync.mjs`, or the site and Stripe will disagree.
  - Shipping is US only: a flat rate, free once the stickers reach a set amount (`shipping` in `catalog.js`). After changing it, run the sync, copy the three shipping lines it prints into `stripe/wrangler.toml` and redeploy the Worker.
  - Never put a Stripe key in the repo or in chat. The Worker's key is a Cloudflare secret, and the sync script reads it from the environment.
- **Logo:** use it exactly as supplied (gold bevel, black outline) and never recolour it. The rose cut-out follows the same rule. The hero rose stays still, by client request.
- **Buy colour:** rose on cream, gold on rose. "Added" is olive. See `DESIGN.md`.
- **Hero Instagram link:** "Follow Us @FortabellaShop" (ES "Síguenos @FortabellaShop", key `hero.follow`) is the third hero action in `index.html`, after the Starter Pack link (`.hero__ig` in `theme.css`). Its link is hard-coded there, separate from `instagram` in `catalog.js`, so change both if the handle changes.
- **Sticker-art fonts:** Montserrat and UnifrakturMaguntia are loaded only for the fallback sticker art. Montserrat matches the logo tagline; UnifrakturMaguntia stands in for the logo's Old English lettering. Neither is a UI font, and both are allowed in the design checker.

## Deploy

- **Repo:** its own git repo, `getsumactright/fortabella`. It is public and listed in the umbrella `.gitignore`.
- **Hosting:** https://fortabellashop.com, on GitHub Pages from the `main` branch root, with the custom domain set by `CNAME`. The home, shop and product pages are indexable, with `robots.txt` and `sitemap.xml`; `thanks.html` and the `4-flor-fuerte/` redirect stubs stay `noindex`. Pushing to `main` redeploys in about 30 seconds.
- **DNS:** Cloudflare (zone fortabellashop.com).
  - Four A records on `@` point to 185.199.108-111.153.
  - `www` is a CNAME to getsumactright.github.io.
  - All records are **DNS only** (grey cloud) so GitHub can issue and renew the HTTPS certificate.
- **Image paths:** product images in `catalog.js` are written `../shared/...`. `store.js` resolves them against its own folder, so pages at any depth work.
- **Asset versions:** all four root pages load `theme.css`, `core.css`, `catalog.js` and `store.js` with one shared `?v=` query. Bump it on every page whenever any of those files changes.
- **Not in git:** `source/client/` (client originals), `.taste-skill/`, `.impeccable/review/` and other local tool output.
