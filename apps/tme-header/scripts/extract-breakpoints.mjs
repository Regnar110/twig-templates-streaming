import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const widths = [320, 375, 480, 600, 768, 900, 1024, 1100, 1280, 1440];
const shotsDir = path.join(process.cwd(), "reference", "screenshots");
fs.mkdirSync(shotsDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });

const report = [];

for (const width of widths) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(400);
  const header = page.locator("header.c-header");
  await header.screenshot({ path: path.join(shotsDir, `${width}px.png`) });
  const info = await header.evaluate((el) => ({
    height: el.getBoundingClientRect().height,
    display: {
      slogans: getComputedStyle(el.querySelector(".c-header__slogans-container")).display,
      topBar: getComputedStyle(el.querySelector(".c-header__top-bar")).display,
      search: getComputedStyle(el.querySelector(".c-header__search")).display,
      menu: getComputedStyle(el.querySelector(".c-header__menu")).display,
      logo: el.querySelector(".c-header__tme-logo")?.getBoundingClientRect(),
      icons: el.querySelectorAll(".c-header__icon").length,
    },
  }));
  report.push({ width, ...info });
}

fs.writeFileSync(path.join(process.cwd(), "reference", "breakpoint-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
