import fs from "fs";
import path from "path";
import { PNG } from "pngjs";

const widths = [320, 768, 1280, 1440];
for (const w of widths) {
  const ref = PNG.sync.read(fs.readFileSync(path.join("reference/screenshots", `${w}px.png`)));
  const act = PNG.sync.read(fs.readFileSync(path.join("tests/output", `actual-${w}px.png`)));
  console.log(w, "ref", ref.width, ref.height, "act", act.width, act.height);
}
