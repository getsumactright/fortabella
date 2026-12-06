---
name: Fortabella
description: Bilingual (EN/ES) fitness sticker shop, Latina-owned. The live site is one direction, Flor Fuerte - the logo's crimson rose, enlarged, on fields of rose.
colors:
  ground: "#fff3e6"
  surface: "#fbe6dc"
  surface-2: "#f3d2c8"
  ink: "#1c0a0e"
  ink-soft: "#6b2a38"
  rose: "#9e0f35"
  rose-hover: "#800a2a"
  rose-deep: "#730a27"
  rose-mist: "#ffe3dc"
  gold: "#f2b51c"
  gold-hover: "#ffc634"
  olive: "#8fa12a"
typography:
  display:
    fontFamily: "Gloock, Bodoni Moda, serif"
    fontSize: "clamp(40px, 4.8vw, 74px)"
    fontWeight: 400
    lineHeight: 1.02
    letterSpacing: "-0.01em"
  statement:
    fontFamily: "Gloock, Bodoni Moda, serif"
    fontSize: "clamp(48px, 7vw, 112px)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1
rounded:
  card: "28px"
  pill: "999px"
spacing:
  gutter-min: "16px"
  gutter-max: "40px"
  grid-gap: "28px"
  head-h: "76px"
  head-h-mobile: "64px"
  max-width: "1360px"
  touch-min: "44px"
components:
  button-buy:
    backgroundColor: "{colors.rose}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "48px"
  button-buy-hover:
    backgroundColor: "{colors.rose-hover}"
  button-buy-on-rose:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 32px"
    height: "56px"
  button-buy-on-rose-hover:
    backgroundColor: "{colors.gold-hover}"
  button-outline-light:
    backgroundColor: "transparent"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    padding: "0 32px"
    height: "56px"
  button-added:
    backgroundColor: "{colors.olive}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
  chip-pressed:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "44px"
---

# Design System: Fortabella

## Overview

**Creative North Star: "Flor Fuerte - the Logo's Rose, Enlarged"**

Fortabella's supplied logo has cream blackletter with a gilded bevel, crimson wild roses with gold centres, olive leaves and a gold diamond between the two halves of the motto. It is the one ornate object on the site. Flor Fuerte takes the logo's own painted rose and builds the shop around it.

The rose becomes full-bleed crimson fields: the home hero, the collections, the shop band, the product image well and the cart's checkout foot. Cream grounds sit between those fields, and one black statement band breaks them up. Gloock headings bring a soft Didone weight and Figtree carries the text.

The client chose this direction on 2026-11-30, and it is the only one on the live site (https://fortabellashop.com). Three other pitch directions existed and were removed on 2026-12-02: Rosa y Oro, Terciopelo and Flash Sheet. They are preserved at the git tag `pitch-demos`, and nothing in this document applies to them.

The shop is one system:
- **Structure:** `shared/css/core.css`.
- **Behaviour and strings:** `shared/js/store.js`, which renders the header, grids, shop, product page, cart drawer and footer in EN and ES.
- **Data:** `shared/data/catalog.js`.
- **Look:** `4-flor-fuerte/theme.css` sets the tokens and every Flor-specific rule. The four root pages (`index.html`, `shop.html`, `product.html`, `thanks.html`) load it.

Density is boutique, not marketplace. Display type is large and sections are generous, roughly 80px to 170px of vertical padding. Grids are four-up on desktop and two-up on phones. The primary visitor arrives from Instagram on a phone, so every interactive target is at least 44px tall.

**Key Characteristics:**
- The client logo is used exactly as supplied, never recoloured or redrawn. Its rose (`shared/brand/rose.webp`) is the site's one motif, shown at its native resolution and held still.
- Rose is the world, not an accent: the hero, collections, shop band, product well and cart foot are all rose fields.
- One filled colour means "buy": rose on light grounds, gold on rose grounds. "Added" turns olive.
- The motto always appears in both languages, joined by the logo's gold diamond.
- The site is fully bilingual. Every UI string lives in EN and ES in `store.js`. Bilingual sticker designs are sold as one product with EN and ES versions.
- The stickers are the client's real designs (`shared/products/*.webp`). Prices, sizes and finishes were confirmed by the client for launch (2026-12-03).

## Colors

The palette comes from the logo itself: crimson from the roses, gold from the bevel, centres and diamond, olive from the leaves, cream from the lettering, and near-black from the outline.

### Token contract
`theme.css` sets these custom properties, and components read only these:
- **Page and surfaces:** `--ground` (page), `--surface` and `--surface-2` (card wells and hover).
- **Text:** `--ink` and `--ink-soft`.
- **Buy colour:** `--accent`, `--accent-hover` and `--accent-ink`.
- **Rose fields:** `--rose` and `--rose-deep`.
- **Accents:** `--gold` (the motto diamond, the buy colour on rose) and `--olive` (the added state).
- **Detailing:** `--sticker-edge` (die-cut halo), `--hover-tint`, `--focus`.
- **Header and footer:** `--head-bg` / `--head-ink`, `--foot-bg` / `--foot-ink`.
- **Shop band:** `--band-bg` / `--band-ink`.
- **States:** `--added-bg` / `--added-ink` and `--save-ink`.

A section that changes ground re-scopes `--ink-soft`, `--sticker-edge` and `--focus` locally instead of hard-coding colours on its children. On rose this means `--ink-soft: #ffe3dc`, `--sticker-edge: rgba(0,0,0,0.3)` and `--focus: var(--gold)`.

### Roles
- **Primary, Rose** (rose; hover rose-hover): the buy colour on cream, and the field colour for the hero, collections, shop band, product well, shop pack card and cart foot.
- **Secondary, Petal Gold** (gold; hover gold-hover): the buy colour wherever the ground is rose. Gold also marks:
  - the pressed filter chip;
  - the cart count over the home hero;
  - the second line of the vow statement;
  - the footer motto;
  - focus rings on rose.
- **Tertiary, Leaf Olive** (olive, with ink text): the "added" state on add buttons.
- **Neutral:**
  - **Cream** (ground): page and header.
  - **Blush** (surface): pack card, chips, product wells.
  - **Petal** (surface-2): hover.
  - **Rose Deep** (rose-deep): the cart's checkout-pending note.
  - **Rose Mist** (rose-mist): soft text on rose.
  - **Black Rose** (ink): the vow band, the footer and the hero sticker's tag.
  - **Rose Ink** (ink-soft): secondary text on cream.

### Named Rules
**The One Buy Colour Rule.** Exactly one filled colour means "add to cart": rose, or gold where the ground is itself rose. Secondary actions are outlined (`.btn--outline-light` on rose) or plain links. The "added" state swaps to a different fill so the buy colour never reads as a confirmation: olive with ink text, or cream for a gold button.

**The Rose Field Rule.** Rose is the site's world, so it may appear as a field many times. There is only one contrasting band: the black vow statement on the home page, with the black footer as its echo. Do not add a second contrasting colour field, such as wine, gold or olive.

## Typography

**Display:** Gloock 400, letter-spacing -0.01em. It sets h1, h2, h3, the cart title, card names, collection names and the product-page price.
**Body:** Figtree at 17px / 1.55 (16px under 560px), weight 400. UI controls use 600, and prices are bold with tabular numerals.

Montserrat 800 and UnifrakturMaguntia are loaded only for the drawn SVG sticker art. `store.js` falls back to that art for products without an image. Neither font is part of the UI type.

### Hierarchy
- **Hero title:** clamp(40px, 4.8vw, 74px), line-height 1.02, max 13ch. On phones it is 32px, centred, max 14ch.
- **Section titles** (favourites, collections, story): clamp(36px, 4.2vw, 64px), line-height 1.02.
- **Statement** (vow band): clamp(48px, 7vw, 112px), line-height 0.98, two lines with the second in gold.
- **Shop and product titles:** clamp(42px, 5vw, 76px). The related-products title is clamp(30px, 3vw, 46px).
- **Collection name:** clamp(28px, 2.6vw, 40px).
- **Pack title:** clamp(28px, 2.6vw, 40px) on the home pack card, and clamp(30px, 3vw, 44px) on the shop pack band.
- **Card name:** 24px (17px on phones).
- **Product price:** 28px Gloock. Card and pack prices are Figtree bold, 20 to 24px.
- **Lede and body:** 18px for vow and story copy (max 40 to 46ch). The hero sub is clamp(17px, 1.35vw, 19px) in rose-mist (max 44ch).
- **Small:** 14 to 15px for meta, counts and cart notes, in `--ink-soft`.

### Named Rules
**The Sentence-Case Rule.** No uppercase tracked labels above headings. The only caps in the system are inside the logo artwork itself.

## Layout

The page is a single centred column, max width 1360px, with a fluid gutter of clamp(16px, 3.2vw, 40px). The sticky header is 76px tall (64px under 560px) on a three-column grid: logo, centred nav, then the language and cart buttons. On the home page the header sits on rose and the nav logo stays hidden while the hero is in view. Once the hero scrolls away (`.past-hero`), the header returns to cream and the logo appears.

### Home (`index.html`)
1. **Hero.** A rose field, min-height 100svh minus the header. On the left: the logo mark, title, sub, and three actions: an outline-light "Shop stickers", a light link to the Starter Pack, and a light Instagram link (line icon plus "Follow Us @FortabellaShop" / "Síguenos @FortabellaShop"). On phones the Instagram link wraps to its own centred line. On the right: the logo's rose at its native 430px width, with one featured sticker tilted -6deg at its lower right. That sticker carries a black pill tag holding its name, price and a gold Add. On phones the hero stacks in this order: logo, title, rose and sticker, sub, then actions, so a sticker and its Add are on the first screen.
2. **Favourites.** Four singles in a row on cream, two-up under 1000px. Card wells have 28px corners that morph to a circle on hover.
3. **Vow band.** A black field. The two-line Gloock statement ("Fuerte / y Fabulosa") sits beside two paragraphs, all aligned to the bottom.
4. **Collections.** A rose field holding a centred, wrapping row of category stickers (three across from tablet up, two on phones, a last odd one centred), tilted -6deg and 5deg. Each has its Gloock name and a count in words. These are stickers on the field, not cards.
5. **Story and pack.** "Motivation that sticks!" copy beside the Starter Pack card (surface, 28px corners, art beside title, savings line, price and rose Add).

### Shop (`shop.html`)
- A rose band holds the title and lede. Below it, on cream, are the filter chips and a live result count. Results are an `auto-fill` grid (240px minimum).
- Stickers sit untiled on cream, alternately tilted -4deg and 4deg. Cards hide the category.
- The pack spans the full row as its own rose card: art, info, EN/ES version picker and gold Add. It stacks under 700px.

### Product (`product.html?id=`)
- A two-column split that stacks under 860px.
- The image well is rose, with the logo's rose at 28% opacity behind the sticker.
- The info column holds the title, Gloock price, EN/ES version picker (`.seg--lg`), large quantity stepper and 56px Add, followed by related stickers.

### Breakpoints
- **1000px:** the hero, vow and story stack, and favourites go two-up.
- **860px:** the product page stacks.
- **700px:** the shop pack card stacks.
- **560px:** phone layout (64px header, 16px body, two-up grids, full-width card Add, header button labels screen-reader only).
- **389px:** the header tightens (12px side padding, 8px column gap, 10px nav gap) so "Our story" / "Nosotras" clears the language button once the logo is in the bar.
- **359px:** the header logo drops to 72px, the language button shows only "EN"/"ES" (no globe), and gaps tighten again. Home collection names shrink with the screen (`min(28px, 7.2vw)`) so "Coffee & companions" fits its column.

## Elevation & Depth

The system is flat. Depth comes from tonal layering (ground, surface, surface-2) and from switching between cream, rose and black fields. The only shadow is the cart drawer's (`-24px 0 60px rgba(0,0,0,0.18)`), because it is a real overlay above a dimmed backdrop (`rgba(20,8,10,0.42)`). Stickers get a soft die-cut halo from `--sticker-edge`, not a box shadow.

### Named Rules
**The Real Material Rule.** Ornament is either a real image or absent. The rose is the logo's own painted rose, with its black backing keyed out. It is never redrawn, traced into SVG, imitated with gradients, or upscaled past its 430px source width.

## Shapes

- **Buttons, chips, the quantity stepper and the version picker:** pills (999px).
- **Cards and the pack card:** 28px corners (`--card-radius`). On the home favourites, the card well morphs to a full circle on hover (0.5s ease-out). Touch devices keep the 28px shape.
- **Stickers laid out by hand** (hero pick, collections, shop grid) are rotated between -6deg and 5deg, never all at one angle. The hero rose is held still, by client request.

## Components

### Buttons
- **Base:** pill, 48px tall, 0 24px padding, Figtree 600 at 16px. Hero buttons are 56px tall with 32px padding, and the product-page Add is 56px.
- **Buy:** rose on cream (`.btn--primary`, `.p-card__add`). Gold with ink text on rose (`.btn--gold`, the hero tag's Add, the shop pack Add, the cart foot's Checkout).
- **Hover and active:** lift 1px on hover and press to scale 0.97, over 0.18s with `--ease-out` (cubic-bezier(0.16, 1, 0.3, 1)). The background moves to the hover token.
- **Secondary on rose:** `.btn--outline-light`, a 2px cream ring that fills cream with rose text on hover. `.link-light` is a 44px-tall text link.
- **Added state:** olive with ink text (`--added-bg` / `--added-ink`), or cream for a gold button. The icon hides.

### Chips (shop filters)
44px tall pills, Figtree 600 at 15px, on `--surface`, moving to `--surface-2` on hover. Each chip shows a count at 70% opacity. The pressed chip (`aria-pressed="true"`) turns gold with ink text.

### Version picker
A segmented pill (`.seg`) on `--surface-2` with EN and ES options. The pressed option is cream with a 2px ink ring and a check icon. On the shop's rose pack card the track is translucent cream and the pressed option is solid cream. Cart lines store the chosen version.

### Product card
- **Structure:** media well, Gloock name, price, and Add (with a version picker for bilingual designs). The whole card is one link via the name's stretched `::after`, and the Add button sits above it.
- **Hover:** the sticker rotates -4deg and scales 1.04 over 0.45s on `--ease-spring` (cubic-bezier(0.22, 1, 0.36, 1), a firm ease-out with no overshoot).
- **Focus:** the card outlines (3px, `--focus`) when its name link is focused.

### Navigation
The header is sticky on `--head-bg`. Nav links are weight 500 with a 2px underline that scales in from the left on hover and for the current page. The language and cart buttons are 44px tall and tint on hover with `--hover-tint`.


The cart count is a 24px badge that bumps when an item is added. It is rose on cream and gold on the home hero.

### Cart drawer
- **Panel:** a native modal `<dialog>` docked right, min(440px, 100vw) wide and full height. It slides in over 0.42s and out over 0.22s.
- **Lines:** an 84px art well (68px on phones) plus name, version, price and quantity stepper. Removing a line offers Undo.
- **Foot:** a rose field holding the subtotal, a free-shipping line ("Add $X more for free shipping.", or a check and "Your shipping is free."), a shipping-and-taxes note, a gold Checkout and a cream "Keep shopping" link. It also shows the pack upsell when it applies.
- **Checkout:** sends the cart to Stripe (see `stripe/README.md`). While Stripe opens, the button reads "Opening secure checkout…" and is disabled. If it fails, an error note shows on rose-deep. Until `checkoutApi` is set in `catalog.js`, it shows the pending note there instead.
- **Return:** a cancelled Stripe checkout lands on `shop.html?checkout=cancelled`, which reopens the cart. A paid one lands on `thanks.html`: a rose field with the rose, the Gloock thanks, an outline-light "Keep shopping" and an Instagram link.
- **Storage:** the cart persists in localStorage (`fortabella:cart:flor`) and falls back to memory in private mode.

### Quantity stepper
A pill on `--surface` with 44px round buttons. The large product-page variant is 52 by 56px (44 by 52px on phones).

### Footer
A black field (`--foot-bg: var(--ink)`) with cream text. It holds the logo mark, the motto in gold, the footer nav (44px targets) and a small line in `#e9cfc4`. There is no sample or demo note.

### Motto
`store.js` renders the motto as English, the gold diamond (a 0.55em square rotated 45deg in `--gold`), then Spanish, each with its `lang` attribute.

### Logo
- **Header wordmark** (`wordmark-720.webp`, from the client's wide wordmark): the lettering on a band of roses and gold scrollwork, in the sticky header.
- **Mark without tagline** (`logo-mark.webp`): the hero and the footer. The motto is set as live text so it reads on rose and black.
- **Unused, kept as brand assets:** `logo-full.png` and `logo-mark-720.webp`.
- **Lockup with its own tagline** (`logo-lockup.webp`): currently unused. If it is ever used, it goes on cream only.
- **Rose cut-out** (`rose.webp`): the hero and the product well. `rose-small.webp` is currently unused.

## Do's and Don'ts

### Do:
- **Do** set colours only through the tokens in `4-flor-fuerte/theme.css`, and re-scope `--ink-soft`, `--sticker-edge` and `--focus` on any section that changes ground.
- **Do** use rose for buy on cream and gold for buy on rose, and give "added" a different fill.
- **Do** show the motto in both languages, joined by the gold diamond.
- **Do** add every sticker, pack, version or category in `shared/data/catalog.js`. Set `image` per version when real art arrives.
- **Do** change prices, sizes and finishes only on the client's word, and keep the cart's pending note as the fallback when `checkoutApi` is empty.
- **Do** honour `prefers-reduced-motion`. The shared rule cuts every animation and transition.

### Don't:
- **Don't** recolour, redraw, crop the lettering of, or apply filters to the client logo or its rose.
- **Don't** rotate, pulse or otherwise animate the hero rose. It is held still by client request.
- **Don't** fade or slide sections in one by one as they scroll into view. Content is visible on load.
- **Don't** imitate materials or flowers with CSS gradients, noise or shadows.
- **Don't** put small uppercase eyebrow labels above headings.
- **Don't** add a second filled button colour, or a second contrasting band, beside the ones above.
- **Don't** bring back tokens, fonts or shapes from the retired pitch directions (Bodoni, Marcellus, Grenze, Jost, Archivo, square or 2px buttons).
- **Don't** invent prices, reviews, testimonials, customer counts, shipping promises or press.
