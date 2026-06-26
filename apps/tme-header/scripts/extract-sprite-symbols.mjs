import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const ids = ["logo-tme-svg", "logo_est1989", "check-basic-svg", "login-svg", "register_user-svg", "client-svg", "magnifier-svg", "quick_buy-svg", "wish_list-svg", "basket-svg", "arrow_down-svg"];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });

const symbols = await page.evaluate((ids) => {
  const result = {};
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el) result[id] = el.outerHTML;
  }
  // find sprite container
  const allSvg = Array.from(document.querySelectorAll("svg"));
  const spriteRoot = allSvg.find((s) => s.querySelector(`#${ids[0]}`));
  if (spriteRoot) result.__root = spriteRoot.outerHTML.slice(0, 80000);
  return result;
}, ids);

fs.writeFileSync(path.join(process.cwd(), "public", "assets", "tme-sprites.json"), JSON.stringify(symbols, null, 2));
console.log("Extracted", Object.keys(symbols).length, "symbols");
await browser.close();
