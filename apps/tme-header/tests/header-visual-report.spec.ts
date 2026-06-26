import { test } from "@playwright/test";
import fs from "fs";
import path from "path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const widths = [320, 768, 1280, 1440];
const refDir = path.join(process.cwd(), "reference", "screenshots");
const outDir = path.join(process.cwd(), "tests", "output");
const reportPath = path.join(process.cwd(), "reference", "QA-VISUAL-REPORT.md");

function loadPng(filePath: string): PNG {
  return PNG.sync.read(fs.readFileSync(filePath));
}

test("generate pixel diff report vs tme.eu", async ({ page }) => {
  const lines: string[] = [
    "# Visual diff report (demo vs tme.eu reference)",
    "",
    "| Viewport | Ref size | Actual size | Diff % | Status |",
    "|----------|----------|-------------|--------|--------|",
  ];

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.waitForSelector(".tme-header");

    const actualPath = path.join(outDir, `actual-${width}px.png`);
    fs.mkdirSync(outDir, { recursive: true });
    await page.locator(".tme-header").screenshot({ path: actualPath });

    const refPath = path.join(refDir, `${width}px.png`);
    if (!fs.existsSync(refPath)) continue;

    const ref = loadPng(refPath);
    const actual = loadPng(actualPath);
    const widthPx = Math.min(ref.width, actual.width);
    const heightPx = Math.min(ref.height, actual.height);

    const refCrop = new PNG({ width: widthPx, height: heightPx });
    const actualCrop = new PNG({ width: widthPx, height: heightPx });
    PNG.bitblt(ref, refCrop, 0, 0, widthPx, heightPx, 0, 0);
    PNG.bitblt(actual, actualCrop, 0, 0, widthPx, heightPx, 0, 0);

    const diff = new PNG({ width: widthPx, height: heightPx });
    const diffPixels = pixelmatch(refCrop.data, actualCrop.data, diff.data, widthPx, heightPx, {
      threshold: 0.15,
      includeAA: true,
    });
    fs.writeFileSync(path.join(outDir, `diff-${width}px.png`), PNG.sync.write(diff));

    const ratio = diffPixels / (widthPx * heightPx);
    const sizeMatch =
      ref.width === actual.width && ref.height === actual.height ? "yes" : "no";
    const status = ratio < 0.01 ? "PASS" : ratio < 0.2 ? "CLOSE" : "FAIL";
    lines.push(
      `| ${width}px | ${ref.width}×${ref.height} | ${actual.width}×${actual.height} (${sizeMatch}) | ${(ratio * 100).toFixed(1)}% | ${status} |`
    );
  }

  lines.push("", "Diff images: `tests/output/diff-{width}px.png`", "");
  fs.writeFileSync(reportPath, lines.join("\n"));
  console.log(lines.join("\n"));
});
