import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });
await page.setViewportSize({ width: 1440, height: 900 });

const logo = page.locator(".c-header__tme-logo");
await logo.screenshot({ path: path.join(process.cwd(), "public", "assets", "tme-logo-ref.png") });

// Find sprite URLs from page
const urls = await page.evaluate(() => {
  const out = [];
  document.querySelectorAll("use").forEach((u) => {
    const href = u.getAttribute("href") || u.getAttribute("xlink:href");
    if (href) out.push(href);
  });
  document.querySelectorAll("script[src], link[href]").forEach((el) => {
    const u = el.src || el.href;
    if (u && (u.includes("sprite") || u.includes("icon") || u.includes("logo"))) out.push(u);
  });
  return [...new Set(out)];
});

fs.writeFileSync(path.join(process.cwd(), "reference", "sprite-urls.json"), JSON.stringify(urls, null, 2));

// Menu item labels
const menuLabels = await page.locator(".c-header__menu-button").allTextContents();
fs.writeFileSync(path.join(process.cwd(), "reference", "menu-labels.json"), JSON.stringify(menuLabels, null, 2));

await browser.close();
console.log("Logo screenshot + menu labels done");
