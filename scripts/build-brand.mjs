import tokens from "../design/component-tokens.json" with { type: "json" };
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { KALOS_LOGO_VIEWBOX, KALOS_WORDMARK } from "../lib/brand.ts";
import { BRAND_ICON_URL, BRAND_ICON_VIEWBOX } from "../lib/brand-icon.ts";

const source = "design/white-arrows-transparent.svg";
const mark = await readFile(source, "utf8");
const paths = [...mark.matchAll(/<path d="([^"]+)"/g)].map(([, d]) => `<path d="${d}" />`);
assert.equal(paths.length, 2, "Expected both arrows in the brand artwork");
const svg = (viewBox, fill, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" fill="${fill}">${body}</svg>\n`;
const symbol = paths.join("");
const logo = (fill) => svg(KALOS_LOGO_VIEWBOX, fill,
  `<svg width="64" height="64" viewBox="${BRAND_ICON_VIEWBOX}">${symbol}</svg><path d="${KALOS_WORDMARK}"/>`);
const favicon = svg(BRAND_ICON_VIEWBOX, "#000",
  `<style>@media(prefers-color-scheme:dark){svg{fill:#fff}}</style>${symbol}`);

// Keep the badge inside the existing icon bounds, including its stroke.
const badge = tokens.defaults["workspace-logo"];
const [x, y, width] = BRAND_ICON_VIEWBOX.split(" ").map(Number);
const stroke = width * badge.stroke;
const inset = stroke / 2;
const offset = 1 - badge.scale;
const workspaceLogo = `// Generated from ${source} by pnpm brand:build.
export function WorkspaceLogo({ size = 18, className, framed = true }: {
  size?: number;
  className?: string;
  framed?: boolean;
}) {
  return (
    <svg aria-hidden="true" className={className} width={size} height={size}
      viewBox="${BRAND_ICON_VIEWBOX}" fill={framed ? "${badge.ink}" : "var(--kalos-brand-fill, currentColor)"}>
      {framed && (
        <rect x="${x + inset}" y="${y + inset}" width="${width - stroke}" height="${width - stroke}"
          rx="${(width * badge.radius).toFixed(1)}" fill="${badge.surface}" stroke="${badge.edge}" strokeWidth="${stroke}" />
      )}
      <g transform={framed ? "translate(${((x + width / 2) * offset).toFixed(3)} ${((y + width / 2) * offset).toFixed(3)}) scale(${badge.scale})" : undefined}>
        ${paths.join("\n        ")}
      </g>
    </svg>
  );
}
`;

await mkdir("public/brand", { recursive: true });
await Promise.all([
  writeFile("components/ui/kalos-workspace-logo.tsx", workspaceLogo),
  writeFile(`public${BRAND_ICON_URL}`, svg(BRAND_ICON_VIEWBOX, "#000", symbol)),
  writeFile("public/brand/kalos-ui-mark-white.svg", svg(BRAND_ICON_VIEWBOX, "#fff", symbol)),
  writeFile("public/brand/kalos-ui-logo.svg", logo("#000")),
  writeFile("public/brand/kalos-ui-logo-white.svg", logo("#fff")),
  writeFile("public/icon.svg", favicon),
]);
console.log("Generated Kalos UI logos, marks, and favicon.");
