import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const outDir = path.join(process.cwd(), "public", "assets");
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });
await page.setViewportSize({ width: 1440, height: 900 });

const logoHtml = await page.locator(".c-header__tme-logo").innerHTML();
fs.writeFileSync(path.join(outDir, "logo-snippet.html"), logoHtml);

const logoImg = page.locator(".c-header__tme-logo img").first();
if (await logoImg.count()) {
  const src = await logoImg.getAttribute("src");
  if (src) {
    const resp = await page.request.get(src.startsWith("http") ? src : `https://www.tme.eu${src}`);
    const ext = src.includes(".svg") ? "svg" : "png";
    fs.writeFileSync(path.join(outDir, `tme-logo.${ext}`), await resp.body());
  }
}

// Extract sprite SVG if present
const sprites = await page.evaluate(() => {
  const svgs = Array.from(document.querySelectorAll("svg symbol, svg defs"));
  return svgs.length;
});

// Download Lato font CSS reference
const fontLinks = await page.evaluate(() =>
  Array.from(document.querySelectorAll("link[rel='stylesheet']"))
    .map((l) => l.href)
    .filter((h) => h.includes("font") || h.includes("lato"))
);

fs.writeFileSync(path.join(process.cwd(), "reference", "font-links.json"), JSON.stringify(fontLinks, null, 2));

// Breakpoint detection
const breakpoints = [];
let prevHeight = 0;
let prevClasses = "";
for (const width of [320, 375, 480, 600, 768, 900, 1024, 1100, 1280, 1440]) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(400);
  const info = await page.locator("header.c-header").evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    className: el.className,
    hidden: Array.from(el.querySelectorAll("[class*='slogan'], [class*='top-bar'], [class*='search'], [class*='menu']"))
      .slice(0, 8)
      .map((n) => ({
        cls: n.className?.toString?.().slice(0, 60),
        display: getComputedStyle(n).display,
        height: n.getBoundingClientRect().height,
      })),
  }));
  if (info.height !== prevHeight || info.className !== prevClasses) {
    breakpoints.push({ width, ...info });
    prevHeight = info.height;
    prevClasses = info.className;
  }
}

fs.writeFileSync(path.join(process.cwd(), "reference", "breakpoint-scan.json"), JSON.stringify(breakpoints, null, 2));
console.log("Assets + breakpoints extracted");
await browser.close();
