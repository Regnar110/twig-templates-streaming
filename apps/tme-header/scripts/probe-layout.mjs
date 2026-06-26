import { chromium } from "@playwright/test";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });

for (const width of [768, 1280]) {
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(400);
  const info = await page.evaluate(() => {
    const q = (s) => document.querySelector(s)?.getBoundingClientRect();
    return {
      header: q(".c-header"),
      slogans: q(".c-header__slogans-container"),
      topBar: q(".c-header__top-bar"),
      body: q(".c-header__tme-logo")?.parentElement?.getBoundingClientRect(),
      logo: q(".c-header__tme-logo"),
      search: q(".c-header__search"),
      menu: q(".c-header__menu"),
    };
  });
  console.log(width, JSON.stringify(info, null, 2));
}
await browser.close();
