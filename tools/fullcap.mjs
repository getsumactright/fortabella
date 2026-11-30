// Full-page capture via the Chrome DevTools Protocol (no dependencies).
// Forces every [data-reveal] visible, loads lazy images and fonts, then shoots the whole page.
// usage: node tools/fullcap.mjs <url> <out.png> [width=1440] [height=900]
import { spawn } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";

const [url, out, w = "1440", h = "900"] = process.argv.slice(2);
if (!url || !out) { console.error("usage: node tools/fullcap.mjs <url> <out.png> [width] [height]"); process.exit(1); }
const chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const port = 9300 + Math.floor(Math.random() * 500);
const profile = "/tmp/fortabella-fullcap-" + port;
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, "--hide-scrollbars", "--no-first-run", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ws;
for (let i = 0; i < 50 && !ws; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = list.find((t) => t.type === "page");
    if (page) ws = new WebSocket(page.webSocketDebuggerUrl);
  } catch { /* chrome still starting */ }
  if (!ws) await sleep(200);
}
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send("Page.enable");
await send("Network.enable");
await send("Network.setCacheDisabled", { cacheDisabled: true });
await send("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: 1, mobile: +w < 600 });
await send("Page.navigate", { url });
await sleep(2500);
await send("Runtime.evaluate", {
  awaitPromise: true,
  expression: `(() => {
    const st = document.createElement('style');
    st.textContent = '*,*::before,*::after{transition:none!important;animation-play-state:paused!important}';
    document.head.appendChild(st);
    document.querySelectorAll('[data-reveal]').forEach((e) => e.classList.add('is-in'));
    return Promise.all([document.fonts.ready, ...[...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => 0); })]).then(() => 1);
  })()`
});
await sleep(800);
const metrics = await send("Page.getLayoutMetrics");
const height = Math.ceil(metrics.result.cssContentSize.height);
const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { x: 0, y: 0, width: +w, height, scale: 1 } });
writeFileSync(out, Buffer.from(shot.result.data, "base64"));
console.log(out, w + "x" + height);
ws.close();
proc.kill();
try { rmSync(profile, { recursive: true, force: true }); } catch { /* best effort */ }
