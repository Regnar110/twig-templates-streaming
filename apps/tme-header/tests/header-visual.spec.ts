import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";

const widths = [320, 375, 768, 1024, 1280, 1440];
const refDir = path.join(process.cwd(), "reference", "screenshots");
const outDir = path.join(process.cwd(), "tests", "output");
const threshold = 0.01; // 1% max diff

function loadPng(filePath: string): PNG {
  const data = fs.readFileSync(filePath);
  return PNG.sync.read(data);
}

test.describe("TME header visual regression", () => {
  for (const width of widths) {
    test(`header at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.waitForSelector(".tme-header");

      const header = page.locator(".tme-header");
      const actualPath = path.join(outDir, `actual-${width}px.png`);
      fs.mkdirSync(outDir, { recursive: true });
      await header.screenshot({ path: actualPath });

      const refPath = path.join(refDir, `${width}px.png`);
      if (!fs.existsSync(refPath)) {
        test.info().annotations.push({ type: "skip", description: `No reference for ${width}px` });
        return;
      }

      const ref = loadPng(refPath);
      const actual = loadPng(actualPath);

      const widthPx = Math.min(ref.width, actual.width);
      const heightPx = Math.min(ref.height, actual.height);

      const refCrop = new PNG({ width: widthPx, height: heightPx });
      const actualCrop = new PNG({ width: widthPx, height: heightPx });

      PNG.bitblt(ref, refCrop, 0, 0, widthPx, heightPx, 0, 0);
      PNG.bitblt(actual, actualCrop, 0, 0, widthPx, heightPx, 0, 0);

      const diff = new PNG({ width: widthPx, height: heightPx });

      const diffPixels = pixelmatch(
        refCrop.data,
        actualCrop.data,
        diff.data,
        widthPx,
        heightPx,
        { threshold: 0.15, includeAA: true }
      );

      const diffPath = path.join(outDir, `diff-${width}px.png`);
      fs.writeFileSync(diffPath, PNG.sync.write(diff));

      const ratio = diffPixels / (widthPx * heightPx);
      test.info().annotations.push({
        type: "diff-ratio",
        description: `${(ratio * 100).toFixed(2)}% (${diffPixels} px)`,
      });

      expect(ratio).toBeLessThan(threshold);
    });
  }
});
