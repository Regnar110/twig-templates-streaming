import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const widths = [320, 375, 768, 1024, 1280, 1440];
const outDir = path.join(process.cwd(), "reference");
const shotsDir = path.join(outDir, "screenshots");

fs.mkdirSync(shotsDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

try {
  await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(3000);

  const headerSelectors = [
    "header",
    "#header",
    ".header",
    "[class*='header']",
    "nav",
  ];

  let header = null;
  for (const sel of headerSelectors) {
    const el = page.locator(sel).first();
    if (await el.count() > 0 && (await el.boundingBox())?.height > 80) {
      header = el;
      break;
    }
  }

  const tokens = {};

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);

    if (header) {
      await header.screenshot({ path: path.join(shotsDir, `${width}px.png`) });
    } else {
      await page.screenshot({ path: path.join(shotsDir, `${width}px-full.png`), fullPage: false, clip: { x: 0, y: 0, width, height: 280 } });
    }
  }

  if (header) {
    await page.setViewportSize({ width: 1440, height: 900 });
    const styles = await header.evaluate((el) => {
      const walk = (node, depth = 0) => {
        if (depth > 4 || !node || node.nodeType !== 1) return [];
        const cs = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        const entry = {
          tag: node.tagName.toLowerCase(),
          class: node.className?.toString?.().slice(0, 120) || "",
          rect: { w: rect.width, h: rect.height },
          bg: cs.backgroundColor,
          color: cs.color,
          fontFamily: cs.fontFamily,
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          lineHeight: cs.lineHeight,
          padding: cs.padding,
          margin: cs.margin,
          border: cs.border,
          borderRadius: cs.borderRadius,
          maxWidth: cs.maxWidth,
        };
        const kids = Array.from(node.children).flatMap((c) => walk(c, depth + 1));
        return [entry, ...kids];
      };
      return walk(el);
    });
    tokens.extractedAt1440 = styles.slice(0, 80);
  }

  fs.writeFileSync(path.join(outDir, "extracted-styles.json"), JSON.stringify(tokens, null, 2));
  console.log("Extraction complete:", outDir);
} catch (err) {
  console.error("Extraction failed:", err.message);
  fs.writeFileSync(path.join(outDir, "extract-error.txt"), err.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}
