import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });

const sprites = await page.evaluate(() => {
  const symbols = Array.from(document.querySelectorAll("svg symbol, svg defs symbol"));
  return symbols.map((s) => ({
    id: s.id,
    html: s.outerHTML,
  }));
});

const out = path.join(process.cwd(), "public", "assets", "sprites.json");
fs.writeFileSync(out, JSON.stringify(sprites, null, 2));
console.log(`Found ${sprites.length} symbols`);

// Also get full inline sprite svg parent
const spriteSvg = await page.evaluate(() => {
  const el = document.querySelector("svg defs")?.closest("svg");
  return el ? el.outerHTML.slice(0, 50000) : null;
});
if (spriteSvg) {
  fs.writeFileSync(path.join(process.cwd(), "public", "assets", "icons-sprite.svg"), spriteSvg);
}

await browser.close();
