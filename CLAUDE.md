# Fortabella

Latina-owned, bilingual (EN/ES) sticker shop for women who love fitness. Motto: "Strength is
beauty / La fortaleza es belleza". Instagram @fortabellastickers; live at
https://fortabellashop.com. Stage: **the site is Flor Fuerte only** (client's pick 2026-11-30); it
has been through two /impeccable critique + fix rounds (reports in `.impeccable/critique/`). The
other three pitch directions and their hub were removed 2026-12-02; restore any of them from the
git tag `pitch-demos`. Product brief: `PRODUCT.md`; design system: `DESIGN.md`.

## Layout

- `index.html` (home), `shop.html` (filters, `?cat=`), `product.html?id=<id>` — **the live site, Flor Fuerte**
- `4-flor-fuerte/` — `theme.css` for those pages (crimson fields, the logo's own rose held still behind the hero sticker; Gloock + Figtree), plus redirect stubs so old `/4-flor-fuerte/*.html` links land on the root pages
- `shared/data/catalog.js` — **the one file to edit to add stickers, categories, prices**; `checkoutUrl` goes here at launch
- `shared/js/store.js` — engine: header/footer/cart dialog injection, EN/ES strings, grids, shop, product page, cart (localStorage key `fortabella:cart:flor`, from `data-demo="flor"`), sticker SVG renderer
- `shared/css/core.css` — structure; `4-flor-fuerte/theme.css` sets the tokens and the look
- `shared/brand/` — `logo-full.png` (from the client's `Logo_transparent.tiff`), `logo-mark.webp` (no tagline; tagline is set as live text so it reads on dark grounds), `logo-mark-720.webp` (nav), `favicon-64.png`
- `tools/fullcap.mjs` — full-page review captures via headless Chrome: `node tools/fullcap.mjs <url> <out.png> [w] [h]`
- `DESIGN.md` + `.impeccable/design.json` — the design system (One Buy Colour, One Field, Real Material); it still describes all four pitch directions, and only Flor Fuerte's section applies now
- `shared/brand/rose.webp`, `rose-small.webp` — roses lifted from the client logo (black backing keyed out); `logo-lockup.webp` includes the logo's own tagline (light grounds only). `rose-small` and `logo-lockup` are unused now but kept as brand assets

Static HTML, no build step. Preview: `python3 -m http.server 8850` from this folder, or the
`fortabella` entry in `.claude/launch.json`. Pages need a server (query strings, localStorage).

## Rules

- **Stickers are the client's real designs** (`shared/products/*.webp`, originals in `source/client/`, not in git). Bilingual designs are one product with `versions` (en/es); the product page has a version picker and cart lines store the version. Products without an image still fall back to the drawn SVG `art` renderer.
- **Sample data:** prices ($4.50 / $12 pack), sizes, finishes and descriptions are placeholders. Confirm with the client. No invented reviews, customer counts, shipping promises or press.
- **Checkout** is not wired: the cart's Checkout button shows a "connects at launch" note until `checkoutUrl` is set.
- Logo is a brand asset: keep its gold bevel and black outline as supplied; never recolour it.
- Montserrat is used only inside sticker art (matches the logo tagline); UnifrakturMaguntia stands in for the logo's Old English lettering on stickers.

## Deploy

- Own git repo → `getsumactright/fortabella` (public; listed in the umbrella `.gitignore`).
- Live: https://fortabellashop.com (GitHub Pages, `main` branch root, custom domain via `CNAME`; all pages `noindex`)
- DNS lives in Cloudflare (zone fortabellashop.com): four A records on `@` to 185.199.108-111.153 and `www` CNAME to getsumactright.github.io, all **DNS only** (grey cloud) so GitHub can issue and renew the HTTPS certificate. Product image paths in `catalog.js` are written `../shared/...`; `store.js` resolves them against its own folder, so pages at any depth work. Pushing to `main` redeploys in about 30 seconds.
- Not in git: `source/client/` (client originals), `.taste-skill/`, `.impeccable/review/` and other local tool output.
