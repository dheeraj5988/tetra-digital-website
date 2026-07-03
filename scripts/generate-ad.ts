/* eslint-disable no-console */
// ----------------------------------------------------------------------------
// Marketing poster generator.
//
// Renders share-ready promo creatives from the LIVE catalog + real brand logos:
//   - marketing/tetra-ad-story.png   (1080x1920, WhatsApp status / IG story)
//   - marketing/tetra-ad-square.png  (1080x1080, feed post)
//
// Usage: npm run ad
// ----------------------------------------------------------------------------

import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { products } from "../src/lib/catalog";
import { brandGlyphs } from "../src/lib/brands.generated";
import { formatPaise, discountPercent } from "../src/lib/utils";

const WHATSAPP_DISPLAY = "+91 97728 80079";

// Curated hero deals for the poster (slug order = display order).
const HERO_SLUGS = [
  "netflix-premium-4k",
  "spotify-premium",
  "chatgpt-plus",
  "canva-pro",
  "jiohotstar-super",
  "youtube-premium",
];

const MONO: Record<string, { label: string; from: string; to: string }> = {
  "jiohotstar-super": { label: "JH", from: "#38bdf8", to: "#4338ca" },
  "zee5-premium": { label: "Z5", from: "#e879f9", to: "#7e22ce" },
};

function logoTile(slug: string, name: string): string {
  const g = brandGlyphs[slug];
  if (g) {
    return `<div class="logo" style="background:#fff">
      <svg viewBox="0 0 24 24" width="46" height="46" fill="${g.hex}"><path d="${g.path}"/></svg>
    </div>`;
  }
  const m = MONO[slug];
  const label = m?.label ?? name.slice(0, 1);
  const grad = m ? `${m.from},${m.to}` : "#22d3ee,#8b5cf6";
  return `<div class="logo" style="background:linear-gradient(135deg,${grad});color:#fff;font-weight:800;font-size:26px">${label}</div>`;
}

function dealRow(slug: string): string {
  const p = products.find((x) => x.slug === slug);
  if (!p) return "";
  const off = discountPercent(p.pricePaise, p.mrpPaise);
  const shortName = p.name.replace(/ (Premium|Plus|Pro|Super)( 4K)?$/i, "");
  return `<div class="deal">
    ${logoTile(p.slug, p.name)}
    <div class="deal-name">
      <div class="dn">${shortName}</div>
      <div class="dd">${p.duration}${off ? ` · <span class="off">${off}% OFF</span>` : ""}</div>
    </div>
    <div class="deal-price">
      <div class="price">${formatPaise(p.pricePaise, { compact: true })}</div>
      ${p.mrpPaise ? `<div class="mrp">${formatPaise(p.mrpPaise, { compact: true })}</div>` : ""}
    </div>
  </div>`;
}

function poster(kind: "story" | "square"): string {
  const isStory = kind === "story";
  const w = 1080;
  const h = isStory ? 1920 : 1080;
  const deals = (isStory ? HERO_SLUGS : HERO_SLUGS.slice(0, 4)).map(dealRow).join("");

  return `<!doctype html><html><head><meta charset="utf-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap');
    *{margin:0;padding:0;box-sizing:border-box}
    body{width:${w}px;height:${h}px;overflow:hidden;font-family:Inter,sans-serif;
      background:#06070f;color:#fff;position:relative}
    .bg{position:absolute;inset:0;
      background:
        radial-gradient(50% 40% at 18% 8%, rgba(34,211,238,0.28), transparent 60%),
        radial-gradient(48% 42% at 92% 12%, rgba(139,92,246,0.30), transparent 58%),
        radial-gradient(60% 40% at 50% 108%, rgba(139,92,246,0.22), transparent 60%);}
    .grid{position:absolute;inset:0;opacity:.35;
      background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),
        linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
      background-size:54px 54px;
      -webkit-mask-image:radial-gradient(circle at 50% 30%,#000,transparent 78%);}
    .wrap{position:relative;padding:${isStory ? "96px 84px" : "70px 80px"};height:100%;display:flex;flex-direction:column}
    .brand{display:flex;align-items:center;gap:20px}
    .mark{width:64px;height:64px;border-radius:16px;
      background:linear-gradient(135deg,rgba(34,211,238,.25),rgba(139,92,246,.25));
      border:1px solid rgba(255,255,255,.12);display:grid;place-items:center}
    .bname{font-family:'Space Grotesk';font-weight:700;font-size:34px;letter-spacing:-.5px}
    .grad{background:linear-gradient(90deg,#67e8f9,#22d3ee,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}
    .pill{margin-top:${isStory ? "70px" : "34px"};align-self:flex-start;font-weight:600;font-size:24px;
      color:#a5f3fc;background:rgba(34,211,238,.12);border:1px solid rgba(34,211,238,.25);
      padding:12px 24px;border-radius:999px}
    h1{font-family:'Space Grotesk';font-weight:700;font-size:${isStory ? "94px" : "72px"};line-height:1.02;
      letter-spacing:-2px;margin-top:26px}
    h1 .l2{display:block}
    .sub{font-size:${isStory ? "34px" : "28px"};color:#9aa4b2;margin-top:24px;max-width:820px}
    .deals{margin-top:${isStory ? "64px" : "38px"};display:flex;flex-direction:column;gap:${isStory ? "22px" : "16px"};flex:1}
    .deal{display:flex;align-items:center;gap:26px;background:rgba(255,255,255,.04);
      border:1px solid rgba(255,255,255,.09);border-radius:26px;padding:${isStory ? "24px 30px" : "18px 26px"}}
    .logo{width:84px;height:84px;border-radius:20px;display:grid;place-items:center;flex:none;
      box-shadow:0 6px 20px rgba(0,0,0,.3)}
    .deal-name{flex:1;min-width:0}
    .dn{font-family:'Space Grotesk';font-weight:600;font-size:38px}
    .dd{font-size:26px;color:#8b95a4;margin-top:4px}
    .off{color:#34d399;font-weight:600}
    .deal-price{text-align:right}
    .price{font-family:'Space Grotesk';font-weight:700;font-size:44px;
      background:linear-gradient(90deg,#67e8f9,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}
    .mrp{font-size:26px;color:#6b7280;text-decoration:line-through}
    .cta{margin-top:${isStory ? "56px" : "30px"};display:flex;align-items:center;justify-content:space-between;gap:24px;
      background:#25D366;color:#0b141a;border-radius:24px;padding:${isStory ? "34px 44px" : "26px 40px"}}
    .cta-t{font-family:'Space Grotesk';font-weight:700;font-size:${isStory ? "40px" : "34px"}}
    .cta-n{font-size:${isStory ? "30px" : "26px"};font-weight:600;opacity:.85}
    .wa{width:${isStory ? "84px" : "70px"};height:${isStory ? "84px" : "70px"};flex:none}
    .foot{margin-top:26px;display:flex;gap:34px;color:#9aa4b2;font-size:26px;font-weight:500;justify-content:center}
    .foot b{color:#e5e7eb}
  </style></head><body>
    <div class="bg"></div><div class="grid"></div>
    <div class="wrap">
      <div class="brand">
        <div class="mark">
          <svg viewBox="0 0 48 48" width="40" height="40">
            <defs>
              <linearGradient id="g" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0" stop-color="#67e8f9"/><stop offset=".5" stop-color="#22d3ee"/><stop offset="1" stop-color="#8b5cf6"/>
              </linearGradient>
              <linearGradient id="l" x1="15" y1="23" x2="33" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#a5f3fc" stop-opacity=".55"/>
              </linearGradient>
            </defs>
            <path d="M24 6 L15 23 L33 23 Z" fill="url(#g)"/>
            <path d="M6 40 L15 23 L24 40 Z" fill="url(#g)" opacity=".9"/>
            <path d="M42 40 L33 23 L24 40 Z" fill="url(#g)" opacity=".9"/>
            <path d="M15 23 L33 23 L24 40 Z" fill="url(#l)"/>
          </svg>
        </div>
        <div class="bname">Tetra<span class="grad">Digital</span></div>
      </div>

      <div class="pill">⚡ Instant delivery · Verified accounts</div>
      <h1>Premium subscriptions.<span class="l2 grad">Unreal prices.</span></h1>
      <div class="sub">OTT, music, AI tools & software — up to 95% off. Pay & receive in minutes.</div>

      <div class="deals">${deals}</div>

      <div class="cta">
        <div>
          <div class="cta-t">Order on WhatsApp</div>
          <div class="cta-n">${WHATSAPP_DISPLAY}</div>
        </div>
        <svg class="wa" viewBox="0 0 24 24" fill="#0b141a"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.06c-.24.68-1.2 1.27-1.98 1.44-.53.11-1.22.2-3.56-.76-2.99-1.24-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .89 2.15.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.18-.31.4-.44.53-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.35 1.46.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.19-.29.39-.24.66-.15.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.69-.17 1.37z"/></svg>
      </div>

      <div class="foot"><span><b>25,000+</b> orders</span><span><b>4.9★</b> rated</span><span><b>24×7</b> support</span></div>
    </div>
  </body></html>`;
}

async function main() {
  const outDir = resolve(process.cwd(), "marketing");
  await mkdir(outDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
  });

  for (const kind of ["story", "square"] as const) {
    const h = kind === "story" ? 1920 : 1080;
    const html = poster(kind);
    const htmlPath = resolve(outDir, `_${kind}.html`);
    await writeFile(htmlPath, html, "utf8");

    const page = await browser.newPage({ viewport: { width: 1080, height: h }, deviceScaleFactor: 1 });
    await page.goto("file://" + htmlPath, { waitUntil: "load", timeout: 30000 });
    await page.evaluate(() => (document as unknown as { fonts: { ready: Promise<unknown> } }).fonts.ready);
    await page.waitForTimeout(500); // let webfonts settle
    const outPath = resolve(outDir, `tetra-ad-${kind}.png`);
    await page.screenshot({ path: outPath });
    await page.close();
    console.log("✓", outPath);
  }

  await browser.close();
  console.log("✅ Marketing creatives written to /marketing");
}

main().catch((e) => {
  console.error("❌ Ad generation failed:", e);
  process.exit(1);
});
