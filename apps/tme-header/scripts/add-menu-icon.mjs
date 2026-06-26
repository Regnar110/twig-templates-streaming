import { chromium } from "@playwright/test";
import fs from "fs";
import path from "path";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
await page.goto("https://www.tme.eu/pl/", { waitUntil: "networkidle", timeout: 90000 });
const html = await page.evaluate(() => document.getElementById("menu_mobile-svg")?.outerHTML || "");
const sprites = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/data/tme-sprites.json"), "utf8"));
if (html) sprites["menu_mobile-svg"] = html;
fs.writeFileSync(path.join(process.cwd(), "src/data/tme-sprites.json"), JSON.stringify(sprites, null, 2));
console.log(html ? "menu_mobile added" : "not found");
await browser.close();
