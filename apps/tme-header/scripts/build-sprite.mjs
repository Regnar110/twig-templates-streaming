import fs from "fs";
import path from "path";

const sprites = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "public", "assets", "tme-sprites.json"), "utf8")
);
const ids = Object.keys(sprites).filter((k) => !k.startsWith("__"));
const body = ids.map((id) => sprites[id]).join("\n");
const html = `<div aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">${body}</div>`;
fs.writeFileSync(path.join(process.cwd(), "public", "assets", "sprite-inline.html"), html);
console.log("sprite-inline.html", ids.length, "icons");
