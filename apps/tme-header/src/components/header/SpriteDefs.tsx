import spriteData from "@/data/tme-sprites.json";

type SpriteMap = Record<string, string>;

const sprites = spriteData as SpriteMap;

/** Oryginalne SVG z tme.eu → <symbol> dla poprawnego <use href="#id"> */
function svgToSymbol(markup: string, id: string): string {
  const viewBoxMatch = markup.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch?.[1] ?? "0 0 50 50";
  const inner = markup
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "");
  return `<symbol id="${id}" viewBox="${viewBox}">${inner}</symbol>`;
}

/** Sam znak TME (3 kwadraty) — pierwszy path z logo-tme-svg */
const LOGO_MARK_PATH =
  "M25.686 43.238l20.796 18.323v22.625h48.772l.001-1.145V61.559l20.792-18.32h25.687V0H92.96v22.626L72.168 40.948h-2.599L48.771 22.626V0H0v43.239h25.686v-.001zM139.442 2.289H95.25v38.659h44.192V2.289zM92.964 43.238H48.771v38.658h44.192V43.238h.001zM46.482 2.289H2.29v38.659h44.192V2.289z";

export function SpriteDefs() {
  const entries = Object.entries(sprites).filter(([k]) => !k.startsWith("__"));

  return (
    <svg aria-hidden="true" className="tme-sprite-defs">
      {entries.map(([id, markup]) => (
        <g key={id} dangerouslySetInnerHTML={{ __html: svgToSymbol(markup, id) }} />
      ))}
      <symbol id="logo-tme-mark" viewBox="0 0 141.732 66">
        <path fillRule="evenodd" clipRule="evenodd" d={LOGO_MARK_PATH} />
      </symbol>
    </svg>
  );
}
