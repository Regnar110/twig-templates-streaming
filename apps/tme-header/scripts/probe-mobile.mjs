import { chromium } from "@playwright/test";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });
await page.setViewportSize({ width: 320, height: 900 });
await page.waitForTimeout(400);
const info = await page.evaluate(() => {
  const q = (s) => document.querySelector(s)?.getBoundingClientRect();
  return {
    header: q(".c-header"),
    topBar: q(".c-header__top-bar"),
    logo: q(".c-header__tme-logo"),
    search: q(".c-header__search"),
    icons: Array.from(document.querySelectorAll(".c-header__icon")).map((el) => el.getBoundingClientRect()),
    phoneLogin: q(".c-header__phone-login-logout"),
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
