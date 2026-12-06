# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- **Code:** static HTML/CSS/JS with no build step.
- **Data:** products live in one data file (`shared/data/catalog.js`), so adding a sticker, pack, language version or category is one new entry.
- **Cart:** client-side and saved per browser.
- **Checkout:** Stripe Checkout, through a small Cloudflare Worker (`stripe/`) that turns the cart into a Stripe Checkout page. It is live on the client's Stripe account since 2026-12-03 and charges real cards. If `checkoutApi` is emptied in the catalog, the cart shows a "checkout opens at launch" note instead. Setup is in `stripe/README.md`.
- **Hosting:** GitHub Pages from the `main` branch, on the custom domain fortabellashop.com.

## Users

Women who train (gym, lifting, running, classes) and who live in both English and Spanish. They buy stickers to decorate water bottles, lifting belts, laptops, planners, gym mirrors and journals, as gifts for gym friends, or as a small reward for themselves. They arrive mostly from Instagram on a phone.

## Product Purpose

Fortabella is a Latina-owned, bilingual sticker company for women who love fitness. The shop sells motivational stickers that pair strength with beauty and cultura. Success: a visitor from Instagram finds a sticker that sounds like her, in her language, and checks out in a few taps.

## Positioning

Bilingual fitness designs with cultura, motivation and personality, because being fuerte and fabulosa go hand in hand. The name fuses two Spanish words, Fortaleza and Belleza. Motto: "Strength is beauty / La fortaleza es belleza".

## Operating Context

- **Stage:** a small catalog of five single stickers and a four-sticker Starter Pack.
  - Three singles come in English and Spanish versions; Cafecito y Kettlebells and Fortabella Signature have one version.
  - Categories: Gym & glam, Coffee & companions, Fortabella Signature, Packs.
  - The Starter Pack is still the original four designs.
- **Growth:** the site must scale to more collections, packs, bundles and categories without a redesign.
- **Live site:** https://fortabellashop.com. The home, shop and product pages are open to search engines since launch (2026-12-03).
- **Instagram:** @fortabellashop.
- **Design direction:** Flor Fuerte, chosen by the client on 2026-11-30 and described in `DESIGN.md`. It is the only direction on the site. The earlier pitch directions were retired on 2026-12-02 and are preserved at the git tag `pitch-demos`.

## Capabilities and Constraints

- **Bilingual:** a full EN/ES toggle covers the UI and product copy, with a bilingual voice in headlines. Sticker phrases stay in their own language. A bilingual design is one product with EN and ES versions, and the cart stores the version chosen.
- **Pages:** home, shop (category filters via `?cat=`), product detail (`product.html?id=`), a cart drawer, and a thank-you page after payment.
- **Prices and product details:** $4.50 per single and $15 for the Starter Pack, with the sizes, finishes and descriptions in `catalog.js`, all confirmed by the client for launch (2026-12-03). No sales tax is collected (Stripe Tax is off).
- **Shipping:** US only, $1.50 flat, free once the stickers reach $20 (set 2026-12-02). The amounts live in `catalog.js` and the cart shows how much more is needed for free shipping.
- **Spanish copy:** the Spanish versions of the client's homepage copy (applied 2026-12-02) were translated by us and approved by the client (2026-12-03).

## Brand Commitments

- **Identity:** the name is Fortabella. The brand is Latina-owned and bilingual.
- **Motto:** "Strength is beauty / La fortaleza es belleza". It always appears in both languages, joined by the logo's gold diamond.
- **Voice:** empowering, warm, feminine, fitness-positive, with Spanish woven in naturally ("fuerte y fabulosa", "cultura", "Mija").
- **Logo** (supplied 2026-11-25 as `Logo_transparent.tiff`): Old English blackletter "Fortabella" in cream with a gilded gold bevel and black outline, crimson wild roses with gold centres, olive leaves and gold filigree. The tagline "STRENGTH IS BEAUTY ◆ LA FORTALEZA ES BELLEZA" is set in bold geometric caps with a gold diamond.
  - Use it as supplied and never recolour it.
  - Flor Fuerte enlarges the logo's own rose as the site's motif.
- **Client brief** (2026-11-25): clean, minimal, elegant and very feminine; simple navigation for picking stickers; able to grow with the catalog.

## Evidence on Hand

- **Sticker designs:** supplied 2026-11-25 and all live on the site:
  - Lifting and Lashes / Pesas y Pestañas
  - Cafecito y Kettlebells
  - I Love Pets and Heavy Sets / Patitas y Pesas
  - I Love Lipstick and Lifting / Amo el Labial y Levantar Pesas
- **Fortabella Signature** (added 2026-12-05): the logo with its motto as a 3 x 2 in sticker, $4.50, in its own Fortabella Signature category. Spanish name "La Fortaleza Es Belleza". Name, price, size and category from the client; the description is ours, written from the art.
- **Wordmark:** a wide wordmark was also supplied. It is the header logo.
- **Copy:** the client supplied the homepage copy, applied 2026-12-02: the hero line, the "Fuerte y Fabulosa" brand story and "Motivation that sticks!".
- **What doesn't exist:** no prices, reviews, testimonials, customer counts, shipping promises or press. Do not make them up. Prices come only from `catalog.js` and Stripe.

## Product Principles

1. Bilingual is the product, not a translation layer.
2. Strength and femininity are one idea, never opposites.
3. Growth without redesign: everything catalog-shaped comes from data.
4. Phone-first: the Instagram visitor is the primary visitor.
