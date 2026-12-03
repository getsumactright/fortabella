#!/usr/bin/env node
/*
  Make Stripe match shared/data/catalog.js: one Stripe Product and one Price per
  sticker version (and per pack version), each Price tagged with the lookup key
  the checkout Worker uses: "fortabella:<id>" or "fortabella:<id>:<version>".
  Each also gets a Spanish-labelled twin ("…@es", product id "…__es") at the same
  price, which the Worker shows on Spanish checkouts. Plus the shipping rates.

    STRIPE_SECRET_KEY=sk_test_… node tools/stripe-sync.mjs           # dry run: prints the plan
    STRIPE_SECRET_KEY=sk_test_… node tools/stripe-sync.mjs --apply   # makes the changes

  Options:
    --apply          write to Stripe (without it nothing changes)
    --live           allow a live key (sk_live_ / rk_live_); test keys need nothing
    --prune          archive Fortabella products in Stripe that are no longer in the catalog
    --site <url>     where product images are served (default https://fortabellashop.com)

  Changing a price in catalog.js and re-running creates a new Stripe Price,
  moves the lookup key to it and archives the old one; past orders keep theirs.
  Run it once in test mode and again in live mode at launch.
*/
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const args = process.argv.slice(2);
const APPLY = args.includes("--apply");
const LIVE_OK = args.includes("--live");
const PRUNE = args.includes("--prune");
const siteAt = args.indexOf("--site");
const SITE = (siteAt >= 0 && args[siteAt + 1] ? args[siteAt + 1] : "https://fortabellashop.com").replace(/\/$/, "");
const KEY = process.env.STRIPE_SECRET_KEY || "";
const API = "https://api.stripe.com/v1";
const PREFIX = "fortabella:";

if (!/^(sk|rk)_(test|live)_/.test(KEY)) {
  console.error("Set STRIPE_SECRET_KEY to the client's Stripe test key (sk_test_… or a restricted rk_test_…).");
  process.exit(1);
}
const LIVE = /_live_/.test(KEY);
if (LIVE && !LIVE_OK) {
  console.error("That is a live key. Re-run with --live when you mean to change the live store.");
  process.exit(1);
}
if (!LIVE && LIVE_OK) {
  console.error("--live was given, but that is a test key (sk_test_ / rk_test_). Use the live secret key from the Dashboard in live mode.");
  process.exit(1);
}

// read the catalog the same way the browser does
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "shared/data/catalog.js"), "utf8"), ctx);
const CAT = ctx.window.FORTABELLA;
const currency = String(CAT.currency || "USD").toLowerCase();

const en = (f) => (f == null ? "" : typeof f === "object" ? f.en || "" : String(f));
const es = (f) => (f == null ? "" : typeof f === "object" ? f.es || f.en || "" : String(f));
const imageUrl = (p) => (p ? SITE + "/" + String(p).replace(/^(\.\.\/)+/, "") : "");

// Stripe has no translated product names, so every sticker version gets a second,
// Spanish-labelled Product and Price at the same amount. The Worker uses the "@es"
// lookup key when the shopper's site is in Spanish.
const wanted = [];
for (const p of CAT.products) {
  const vs = p.versions && p.versions.length ? p.versions : [null];
  for (const v of vs) {
    const img = imageUrl((v && v.image) || en(p.image));
    const key = PREFIX + p.id + (v ? ":" + v.id : "");
    const productId = ("fortabella_" + p.id + (v ? "_" + v.id : "")).replace(/-/g, "_");
    const base = { images: img ? [img] : [], cents: Math.round(Number(p.price) * 100) };
    const meta = { site: "fortabella", catalog_id: p.id, version: v ? v.id : "" };
    wanted.push({ ...base, key, productId, name: v ? en(v.name) : en(p.name), description: en(p.description), metadata: { ...meta, label: "en" } });
    wanted.push({ ...base, key: key + "@es", productId: productId + "__es", name: v ? es(v.name) : es(p.name), description: es(p.description), metadata: { ...meta, label: "es" } });
  }
}

console.log(`${LIVE ? "LIVE" : "TEST"} mode · ${APPLY ? "applying" : "dry run (add --apply to write)"} · ${wanted.length} items · images from ${SITE}\n`);

let changes = 0;
for (const w of wanted) {
  const notes = [];
  // product
  const prod = await stripe("GET", "/products/" + w.productId);
  if (prod.error && prod.error.code === "resource_missing") {
    notes.push("create product");
    if (APPLY) must(await stripe("POST", "/products", { id: w.productId, name: w.name, description: w.description || undefined, images: w.images, metadata: w.metadata }));
  } else if (prod.error) {
    fatal(prod.error);
  } else {
    const differs = prod.name !== w.name || (prod.description || "") !== w.description || JSON.stringify(prod.images || []) !== JSON.stringify(w.images) || !prod.active;
    if (differs) {
      notes.push("update product");
      if (APPLY) must(await stripe("POST", "/products/" + w.productId, { name: w.name, description: w.description || "", images: w.images.length ? w.images : "", active: true, metadata: w.metadata }));
    }
  }
  // price
  const found = must(await stripe("GET", "/prices?active=true&lookup_keys[]=" + encodeURIComponent(w.key)));
  const cur = found.data[0];
  const same = cur && cur.unit_amount === w.cents && cur.currency === currency && cur.product === w.productId;
  if (!same) {
    notes.push(cur ? `new price ${money(w.cents)} (was ${money(cur.unit_amount)})` : `create price ${money(w.cents)}`);
    if (APPLY) {
      must(await stripe("POST", "/prices", { product: w.productId, currency, unit_amount: w.cents, lookup_key: w.key, transfer_lookup_key: true, metadata: w.metadata }));
      if (cur) must(await stripe("POST", "/prices/" + cur.id, { active: false }));
    }
  }
  changes += notes.length;
  console.log(`${notes.length ? "•" : "✓"} ${w.key.padEnd(42)} ${w.name}${notes.length ? "  →  " + notes.join(", ") : ""}`);
}

// ---------- shipping rates (catalog.shipping → Stripe; the Worker reads their ids from wrangler.toml) ----------
const ship = CAT.shipping || {};
const shipIds = {};
if (ship.flat == null) {
  console.log("\n– shipping: not set (catalog.js shipping.flat is null), so checkout charges no shipping");
} else {
  const wantRates = [{ kind: "flat", cents: Math.round(Number(ship.flat) * 100), name: "Shipping · Envío" }];
  if (Number(ship.freeOver) > 0) wantRates.push({ kind: "free", cents: 0, name: "Free shipping · Envío gratis" });
  const have = [];
  let next;
  do {
    const pg = must(await stripe("GET", "/shipping_rates?active=true&limit=100" + (next ? "&starting_after=" + next : "")));
    have.push(...pg.data.filter((r) => r.metadata && r.metadata.site === "fortabella"));
    next = pg.has_more ? pg.data[pg.data.length - 1].id : null;
  } while (next);
  console.log("");
  for (const kind of ["flat", "free"]) {
    const w = wantRates.find((x) => x.kind === kind);
    const cur = have.filter((r) => r.metadata.kind === kind);
    const match = w && cur.find((r) => r.fixed_amount && r.fixed_amount.amount === w.cents && r.fixed_amount.currency === currency && r.display_name === w.name);
    if (w && match) {
      shipIds[kind] = match.id;
      console.log(`✓ shipping:${kind.padEnd(33)} ${w.name}, ${money(w.cents)}`);
    } else if (w) {
      changes++;
      console.log(`• shipping:${kind.padEnd(33)} ${w.name}, ${money(w.cents)}  →  create shipping rate`);
      if (APPLY) shipIds[kind] = must(await stripe("POST", "/shipping_rates", { display_name: w.name, type: "fixed_amount", fixed_amount: { amount: w.cents, currency }, metadata: { site: "fortabella", kind } })).id;
    }
    for (const old of cur) {
      if (old === match) continue;
      changes++;
      console.log(`• shipping:${kind.padEnd(33)} archive old rate ${old.id}`);
      if (APPLY) must(await stripe("POST", "/shipping_rates/" + old.id, { active: false }));
    }
  }
}

// Fortabella products in Stripe that the catalog no longer has
const keep = new Set(wanted.map((w) => w.productId));
let after;
const stale = [];
do {
  const page = must(await stripe("GET", "/products?active=true&limit=100" + (after ? "&starting_after=" + after : "")));
  for (const p of page.data) if (p.id.startsWith("fortabella_") && !keep.has(p.id)) stale.push(p);
  after = page.has_more ? page.data[page.data.length - 1].id : null;
} while (after);
for (const p of stale) {
  console.log(`! ${p.id} (${p.name}) is in Stripe but not in the catalog${PRUNE ? "  →  archive" : " (use --prune to archive it)"}`);
  if (PRUNE) {
    changes++;
    if (APPLY) {
      const prices = must(await stripe("GET", "/prices?active=true&limit=100&product=" + p.id));
      for (const pr of prices.data) must(await stripe("POST", "/prices/" + pr.id, { active: false }));
      must(await stripe("POST", "/products/" + p.id, { active: false }));
    }
  }
}

console.log(`\n${changes ? changes + " change(s) " + (APPLY ? "made." : "planned. Re-run with --apply to make them.") : "Stripe already matches the catalog."}`);

if (ship.flat != null) {
  const id = (k) => shipIds[k] || (APPLY ? "" : "(created on --apply)");
  const over = Number(ship.freeOver) > 0 ? String(Math.round(Number(ship.freeOver) * 100)) : "0";
  console.log(`
Shipping settings for the checkout Worker. They must match stripe/wrangler.toml [vars];
if they don't, update it and run: cd stripe && npx wrangler deploy
  SHIPPING_RATE_ID = "${id("flat")}"
  FREE_SHIPPING_RATE_ID = "${Number(ship.freeOver) > 0 ? id("free") : ""}"
  FREE_SHIPPING_OVER = "${over}"`);
}

// ---------- helpers ----------
function money(c) { return (c / 100).toLocaleString("en-US", { style: "currency", currency: currency.toUpperCase() }); }
function must(r) { if (r.error) fatal(r.error); return r; }
function fatal(e) { console.error("Stripe error:", e.message || e.code || e); process.exit(1); }

async function stripe(method, p, params) {
  const init = { method, headers: { Authorization: "Bearer " + KEY } };
  if (params) {
    init.headers["Content-Type"] = "application/x-www-form-urlencoded";
    init.body = encode(params);
  }
  const res = await fetch(API + p, init);
  const data = await res.json().catch(() => ({ error: { message: "HTTP " + res.status } }));
  if (!res.ok && !data.error) data.error = { message: "HTTP " + res.status };
  return data;
}

// Stripe's form encoding: nested objects become a[b]=c, arrays a[0]=c; an empty string clears a field
function encode(obj, prefix, out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    const name = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) v.forEach((x, i) => (typeof x === "object" ? encode(x, `${name}[${i}]`, out) : out.append(`${name}[${i}]`, String(x))));
    else if (v && typeof v === "object") encode(v, name, out);
    else out.append(name, String(v));
  }
  return out;
}
