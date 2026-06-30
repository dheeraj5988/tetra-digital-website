/* eslint-disable no-console */
// ----------------------------------------------------------------------------
// Competitor price monitor.
//
// Loads each competitor storefront in a real headless browser (Playwright),
// waits for client-side rendering, then heuristically extracts product names
// and prices. Writes the result to `scripts/competitor_prices.json`.
//
// NOTE: these storefronts sit behind bot protection (Cloudflare) and returned
// HTTP 403 to plain HTTP fetches during development. Playwright drives a full
// browser, which usually clears that wall; if a site still blocks automation,
// the run records `status: "blocked"` for that site instead of failing the
// whole job. You can pass cookies/headers via env to authenticate if needed.
//
// Usage:
//   npm run scrape
//   COMPETITOR_HEADFUL=1 npm run scrape      # watch it run
//
// This monitors publicly listed prices for competitive analysis only.
// ----------------------------------------------------------------------------

import { chromium, type Browser, type Page } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const TARGETS = [
  "https://www.initiators.shop/",
  "https://dreamcrest.net/",
  "https://dreamstarsolution.com/",
];

interface ScrapedItem {
  name: string;
  priceText: string;
  priceValue: number | null;
}

interface SiteResult {
  url: string;
  status: "ok" | "blocked" | "error";
  scrapedAt: string;
  title?: string;
  whatsapp?: string | null;
  itemCount: number;
  items: ScrapedItem[];
  note?: string;
}

const PRICE_RE = /(?:₹|Rs\.?|INR|\$)\s?\d[\d,]*(?:\.\d{1,2})?/i;

function parsePrice(text: string): number | null {
  const match = text.replace(/,/g, "").match(/\d+(?:\.\d{1,2})?/);
  return match ? Number(match[0]) : null;
}

/** Run inside the page to pull candidate product/price pairs from the DOM. */
async function extractItems(page: Page): Promise<{ name: string; priceText: string }[]> {
  return page.evaluate(() => {
    const re = /(?:₹|Rs\.?|INR|\$)\s?\d[\d,]*(?:\.\d{1,2})?/i;
    const seen = new Set<string>();
    const results: { name: string; priceText: string }[] = [];

    // Common storefront card selectors across Shopify / WooCommerce / custom.
    const cardSelectors = [
      "[class*='product']",
      "[class*='card']",
      "li",
      "article",
      "div",
    ];
    const cards = new Set<Element>();
    for (const sel of cardSelectors) {
      document.querySelectorAll(sel).forEach((el) => cards.add(el));
    }

    cards.forEach((card) => {
      const text = (card.textContent || "").replace(/\s+/g, " ").trim();
      if (!text || text.length > 220) return;
      const priceMatch = text.match(re);
      if (!priceMatch) return;

      // Heuristic name: a heading inside the card, else the text before the price.
      const heading = card.querySelector("h1,h2,h3,h4,[class*='title'],[class*='name']");
      let name = heading?.textContent?.replace(/\s+/g, " ").trim() || "";
      if (!name) {
        name = text.slice(0, text.indexOf(priceMatch[0])).trim();
      }
      name = name.slice(0, 100);
      if (!name) return;

      const key = `${name}|${priceMatch[0]}`;
      if (seen.has(key)) return;
      seen.add(key);
      results.push({ name, priceText: priceMatch[0] });
    });

    return results.slice(0, 60);
  });
}

async function findWhatsApp(page: Page): Promise<string | null> {
  return page.evaluate(() => {
    const a = Array.from(document.querySelectorAll("a[href]")).find((el) =>
      /wa\.me|api\.whatsapp\.com|whatsapp/i.test((el as HTMLAnchorElement).href)
    ) as HTMLAnchorElement | undefined;
    return a ? a.href : null;
  });
}

async function scrapeSite(browser: Browser, url: string): Promise<SiteResult> {
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
    locale: "en-IN",
    viewport: { width: 1366, height: 900 },
    extraHTTPHeaders: { "Accept-Language": "en-IN,en;q=0.9" },
  });
  const page = await context.newPage();
  const base: SiteResult = {
    url,
    status: "error",
    scrapedAt: new Date().toISOString(),
    itemCount: 0,
    items: [],
  };

  try {
    const resp = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45_000 });
    // Allow client-side rendering / lazy lists to settle.
    await page.waitForTimeout(3500);

    const status = resp?.status() ?? 0;
    const title = await page.title().catch(() => undefined);

    if (status === 403 || status === 503 || /just a moment|attention required/i.test(title || "")) {
      return { ...base, status: "blocked", title, note: `HTTP ${status} — bot protection.` };
    }

    const [rawItems, whatsapp] = await Promise.all([extractItems(page), findWhatsApp(page)]);
    const items: ScrapedItem[] = rawItems
      .map((it) => ({ ...it, priceValue: parsePrice(it.priceText) }))
      .filter((it) => it.priceValue !== null);

    return {
      ...base,
      status: "ok",
      title,
      whatsapp,
      itemCount: items.length,
      items,
    };
  } catch (err) {
    return { ...base, status: "error", note: err instanceof Error ? err.message : String(err) };
  } finally {
    await context.close();
  }
}

async function main() {
  console.log(`🔎 Scraping ${TARGETS.length} competitor sites...`);
  const browser = await chromium.launch({
    headless: !process.env.COMPETITOR_HEADFUL,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined,
  });

  const results: SiteResult[] = [];
  for (const url of TARGETS) {
    process.stdout.write(`   • ${url} ... `);
    const result = await scrapeSite(browser, url);
    console.log(`${result.status}${result.status === "ok" ? ` (${result.itemCount} items)` : ""}`);
    results.push(result);
  }

  await browser.close();

  const outPath = resolve(process.cwd(), "scripts/competitor_prices.json");
  const payload = {
    generatedAt: new Date().toISOString(),
    targetCount: TARGETS.length,
    sites: results,
  };
  await writeFile(outPath, JSON.stringify(payload, null, 2), "utf8");
  console.log(`\n✅ Wrote ${outPath}`);

  const blocked = results.filter((r) => r.status !== "ok");
  if (blocked.length) {
    console.log(
      `⚠️  ${blocked.length} site(s) not fully scraped (bot protection or error). ` +
        `See the JSON for per-site status.`
    );
  }
}

main().catch((err) => {
  console.error("❌ Scrape failed:", err);
  process.exit(1);
});
