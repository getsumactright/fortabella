/*
  Fortabella checkout: a Cloudflare Worker that turns the site's cart into a
  Stripe Checkout page.

  The browser sends  POST /checkout  { lang: "en"|"es", items: [{ id, v, qty }] }
  and gets back  { url }  to send the shopper to.

  Prices never come from the browser. Each cart line maps to a Stripe Price by
  its lookup key, "fortabella:<product id>" or "fortabella:<product id>:<version>",
  which tools/stripe-sync.mjs creates from shared/data/catalog.js. Spanish
  checkouts use the Spanish-labelled twin, "…@es", at the same price, so Stripe's
  page shows the Spanish names and descriptions. The same keys
  exist in test mode and live mode, so switching modes only means swapping the
  secret key.

  Settings (wrangler.toml [vars], or the Worker's Settings → Variables):
    STRIPE_SECRET_KEY      secret: sk_test_… or rk_test_… (sk_live_… at launch)
    ALLOWED_ORIGINS        comma-separated site origins allowed to call this
    SHIP_COUNTRIES         comma-separated ISO country codes, e.g. "US" or "US,PR,CA"
    SHIPPING_RATE_ID       the flat shipping rate (shr_…); empty = no shipping charge
    FREE_SHIPPING_RATE_ID  the $0 shipping rate (shr_…) offered once the subtotal reaches…
    FREE_SHIPPING_OVER     …this many cents, e.g. "2500"; "0" = never free
                           tools/stripe-sync.mjs creates both rates and prints these three lines.
    AUTOMATIC_TAX          "true" to let Stripe Tax add sales tax
    ALLOW_PROMOTION_CODES  "true" to show a promo code field
*/

const STRIPE_API = "https://api.stripe.com/v1";
const KEY_PREFIX = "fortabella:";
const ES_SUFFIX = "@es";
const MAX_LINES = 20;
const MAX_QTY = 99;

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = list(env.ALLOWED_ORIGINS || "https://fortabellashop.com");
    const originOk = allowed.includes(origin);
    const cors = originOk ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : { Vary: "Origin" };
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: originOk ? 204 : 403,
        headers: { ...cors, "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" }
      });
    }
    if (url.pathname !== "/checkout" || request.method !== "POST") return json({ error: "not_found" }, 404, cors);
    if (!originOk) return json({ error: "origin_not_allowed" }, 403, cors);
    if (!env.STRIPE_SECRET_KEY) return json({ error: "not_configured" }, 503, cors);

    let body;
    try { body = await request.json(); } catch { return json({ error: "bad_request" }, 400, cors); }
    const items = readCart(body && body.items);
    if (!items) return json({ error: "bad_cart" }, 400, cors);
    const lang = body.lang === "es" ? "es" : "en";

    // look every line up by lookup key; anything Stripe doesn't know is refused.
    // Spanish checkouts prefer the Spanish-labelled twin ("…@es") and fall back to the base price.
    const keys = items.map((it) => it.key);
    const wantKeys = lang === "es" ? keys.flatMap((k) => [k, k + ES_SUFFIX]) : keys;
    const query = ["active=true", "limit=100"].concat(wantKeys.map((k) => "lookup_keys[]=" + encodeURIComponent(k))).join("&");
    const prices = await stripe(env, "GET", "/prices?" + query);
    if (prices.error) return fail("price lookup", prices.error, cors);
    const byKey = {};
    for (const p of prices.data) byKey[p.lookup_key] = p;
    for (const it of items) it.price = (lang === "es" && byKey[it.key + ES_SUFFIX]) || byKey[it.key];
    const missing = items.filter((it) => !it.price).map((it) => it.key);
    if (missing.length) return json({ error: "unknown_item", items: missing.map((k) => k.slice(KEY_PREFIX.length)) }, 409, cors);

    const form = new URLSearchParams();
    form.set("mode", "payment");
    form.set("locale", lang);
    form.set("success_url", origin + "/thanks.html?session_id={CHECKOUT_SESSION_ID}");
    form.set("cancel_url", origin + "/shop.html?checkout=cancelled");
    form.set("billing_address_collection", "auto");
    form.set("metadata[site]", "fortabellashop.com");
    form.set("metadata[lang]", lang);
    items.forEach((it, i) => {
      form.set(`line_items[${i}][price]`, it.price.id);
      form.set(`line_items[${i}][quantity]`, String(it.qty));
    });
    list(env.SHIP_COUNTRIES || "US").forEach((c, i) => form.set(`shipping_address_collection[allowed_countries][${i}]`, c.toUpperCase()));
    // flat shipping, or free once the sticker subtotal (Stripe's own prices) reaches the threshold
    const subtotal = items.reduce((n, it) => n + (it.price.unit_amount || 0) * it.qty, 0);
    const freeOver = Number(env.FREE_SHIPPING_OVER) || 0;
    const rate = env.FREE_SHIPPING_RATE_ID && freeOver > 0 && subtotal >= freeOver ? env.FREE_SHIPPING_RATE_ID : env.SHIPPING_RATE_ID;
    if (rate) form.set("shipping_options[0][shipping_rate]", rate);
    if (env.AUTOMATIC_TAX === "true") form.set("automatic_tax[enabled]", "true");
    if (env.ALLOW_PROMOTION_CODES === "true") form.set("allow_promotion_codes", "true");

    const session = await stripe(env, "POST", "/checkout/sessions", form);
    if (session.error) return fail("session create", session.error, cors);
    return json({ url: session.url }, 200, cors);
  }
};

// a cart is 1–20 lines of { id, v, qty }; duplicate lines are merged
function readCart(raw) {
  if (!Array.isArray(raw) || !raw.length || raw.length > MAX_LINES) return null;
  const merged = new Map();
  for (const it of raw) {
    if (!it || typeof it !== "object") return null;
    const id = String(it.id || ""), v = String(it.v || ""), qty = Number(it.qty);
    if (!/^[a-z0-9-]{1,64}$/.test(id) || !/^([a-z]{2})?$/.test(v)) return null;
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    const key = KEY_PREFIX + id + (v ? ":" + v : "");
    merged.set(key, Math.min(MAX_QTY, (merged.get(key) || 0) + qty));
  }
  return [...merged].map(([key, qty]) => ({ key, qty }));
}

async function stripe(env, method, path, form) {
  const headers = { Authorization: "Bearer " + env.STRIPE_SECRET_KEY };
  if (form) headers["Content-Type"] = "application/x-www-form-urlencoded";
  try {
    const res = await fetch(STRIPE_API + path, { method, headers, body: form ? form.toString() : undefined });
    const data = await res.json();
    if (!res.ok && !data.error) data.error = { message: "HTTP " + res.status };
    return data;
  } catch (e) {
    return { error: { message: String((e && e.message) || e) } };
  }
}

function fail(step, error, cors) {
  console.error("stripe " + step + " failed:", error && (error.message || error.code));
  return json({ error: "stripe_error" }, 502, cors);
}

function list(s) { return String(s || "").split(",").map((x) => x.trim()).filter(Boolean); }

function json(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" } });
}
