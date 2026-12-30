export type Keyword = { text: string; volume: number; change: number; trend?: number[] };
export type Analysis = Keyword & { share: number };
function keyword(text: string, volume: number, change: number, trend?: number[]): Keyword {
  return { text, volume: volume * 1000, change: change * 1000, trend };
}
export const popular = [
  keyword("Kalos UI components", 205, 2.1),
  keyword("northwind vs semrush", 195, 2.1),
  keyword("northwind ai visibility", 147, 2.1),
  keyword("geo", 133, -2.1),
  keyword("aeo", 131, 2.1),
  keyword("seo vs aeo", 108, -2.1),
  keyword("boost ai visibility", 114, 2.1),
];
export const rising = [
  keyword("generative ai tools", 135, 2.1, [2, 2, 6, 7, 6, 3, 8, 6, 10, 7, 9, 5]),
  keyword("aeo", 120, 1.4, [2, 9, 3, 4, 6, 5, 2, 8, 3, 11, 8, 9]),
  keyword("generative ai", 97, 1.8, [6, 3, 4, 6, 9, 5, 4, 9, 11, 7, 9, 8]),
  keyword("boost ai visibility", 72, 3.4),
  keyword("google ai overviews", 70, 2.9),
  keyword("ai content optimization", 64, 6.4),
  keyword("seo", 42, 7.1),
];
export const falling = [
  keyword("best seo tools 2026", 88.1, -5.6),
  keyword("geo", 133, -2.1, [7, 8, 4, 6, 5, 7, 3, 4, 2, 6, 4, 5]),
  keyword("seo vs aeo", 108, -2.1),
  keyword("northwind ai", 35, -2.7),
  keyword("keyword research tool", 51.2, -1.9),
  keyword("backlink checker", 33.8, -1.4),
  keyword("rank tracker", 27.5, -1.1),
];
export const prompts = [
  rising[1],
  keyword("aeo tools", 22.7, 4.1),
  keyword("answer engine optimization", 58.6, 5.2),
  keyword("ai search visibility", 47.3, 7.8),
  rising[5],
  keyword("ai overviews tracking", 15.6, 2.6),
  keyword("northwind ai visibility", 549, 76.2),
  falling[3],
  falling[1],
  keyword("geo vs seo", 28.4, 3.3),
  rising[6],
  falling[2],
  keyword("seo tools", 96, 6),
  popular[0],
  popular[1],
  ...rising.filter((_, i) => [0, 2, 3, 4].includes(i)),
  falling[0],
  ...falling.slice(4),
  keyword("提示词优化", 26, 1.8),
  keyword("提示词模版", 18, -1.2),
  keyword("提示词分析工具", 14, 2.4),
  keyword("人工智能搜索", 41, 3.2),
];
export function compact(n: number) {
  const i = Math.min(3, Math.floor(Math.log10(Math.max(1, Math.abs(n))) / 3));
  return Number((Math.abs(n) / 1000 ** i).toFixed(1)) + ["", "k", "M", "B"][i];
}
// Stable sample metrics for prompts outside the supplied dataset.
function seedOf(text: string) {
  let n = 17;
  for (const char of text) n = (Math.imul(n, 31) + char.charCodeAt(0)) >>> 0;
  return n;
}
export function series(row: Keyword) {
  if (row.trend?.length) return row.trend;
  const seed = seedOf(row.text);
  return Array.from(
    { length: 12 },
    (_, i) => Math.sign(row.change) * i + Math.sin(seed + i * 1.8) * 1.25 + Math.cos(seed + i * 3.2) * 0.65,
  );
}
export function sample(text: string, source: Keyword[], workspace: string): Analysis {
  const key = text.toLowerCase(),
    seed = seedOf(key);
  const row = source.find((r) => r.text.toLowerCase() === key);
  return {
    volume: 100 * (20 + (seed % 910)),
    change: 100 * ((seed % 99) - 48),
    ...row,
    text,
    share: key.includes(workspace.toLowerCase()) ? 0.86 : (seed % 50) / 100,
  };
}
