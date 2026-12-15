export const periods = [
  { label: "近 7 天", days: 7 },
  { label: "近 14 天", days: 14 },
  { label: "近 30 天", days: 30 },
  { label: "自定义", days: 21 },
] as const;

export type Period = (typeof periods)[number]["days"];
export type UsageModel = {
  id: string;
  name: string;
  maker: string;
  color: string;
  runs: number;
  tokens: number;
  cost: number;
  success: number;
  change: { runs: number; tokens: number };
  lastUsed: string;
  daily: number[];
};

// The demo's weekly totals and daily trend samples are independent fixtures.
// Daily samples below are expressed in thousands of tokens.
const samples = [
  {
    id: "sonnet", name: "Sonnet 5.5", maker: "Anthropic", runs: 6240, tokens: 21400000,
    cost: 642, success: 96.2, change: { runs: 520, tokens: 1900000 }, lastUsed: "2 分钟前",
    daily: [3873,3844,3606,3519,3048,2930,3030,3576,3910,3319,3864,3974,3693,3271,2930,3040,2588,2766,3385,3634,3668,3049,3288,2663,2577,2437,2574,2655,2997,3214],
  },
  {
    id: "opus", name: "Opus 5.5", maker: "Anthropic", runs: 1880, tokens: 14200000,
    cost: 1070, success: 94.8, change: { runs: 210, tokens: 1100000 }, lastUsed: "4 分钟前",
    daily: [1434,1606,2231,2844,2662,2544,2115,1684,1751,1266,1832,1569,1588,2011,1982,1808,2122,1623,1529,1840,1496,2103,2271,2413,2029,1871,2263,1852,1848,1283],
  },
  {
    id: "gpt", name: "GPT-6", maker: "OpenAI", runs: 2310, tokens: 7100000,
    cost: 213, success: 93.1, change: { runs: -140, tokens: -400000 }, lastUsed: "13 分钟前",
    daily: [1126,1376,1415,1693,1681,1360,1170,697.3,483.3,285.2,761.9,586.4,740.6,813,1122,1205,1005,859.4,730.1,543.1,787.1,1072,1445,1620,1695,1726,1237,1138,1084,1174],
  },
  {
    id: "gemini", name: "Gemini 3.8 Pro", maker: "Google", runs: 1420, tokens: 4300000,
    cost: 99, success: 91.7, change: { runs: 90, tokens: 300000 }, lastUsed: "21 分钟前",
    daily: [610.5,497,539.9,453.1,252,397.4,625.2,922.9,1106,1217,786.9,574.5,522.7,597.5,590.8,727.3,980.7,816.3,799.7,672.2,481.4,663.2,686.5,379.8,502.8,467.4,478.8,853.6,660,705.5],
  },
  {
    id: "haiku", name: "Haiku 5.5", maker: "Anthropic", runs: 410, tokens: 1000000,
    cost: 4.1, success: 98.5, change: { runs: 60, tokens: 100000 }, lastUsed: "1 小时前",
    daily: [151.9,63.8,35,118.8,83.5,168.2,167.4,202,162.4,79.1,35,35,56.7,46.8,121.8,104.7,127.9,123.6,121.5,78.1,112.2,59,60.8,144.7,200.5,215.1,160.8,182.2,112.9,149.9],
  },
  {
    id: "deepseek", name: "DeepSeek V4", maker: "DeepSeek", runs: 120, tokens: 300000,
    cost: 0.9, success: 87.5, change: { runs: -30, tokens: -100000 }, lastUsed: "昨天",
    daily: [42.3,19.4,14.4,10.5,35.6,20,49.9,67.6,52.6,41.5,47.9,50,53.1,18.6,37.4,43.2,32.3,53,63,43.5,42,53.7,24.8,38.2,31.8,30.9,34.8,67.1,59.7,42.8],
  },
];

export function sampleUsage(days: Period): UsageModel[] {
  const scale = (value: number) => Math.round(value * days / 7);
  return samples.map(model => ({
    ...model,
    color: `var(--d02-${model.id})`,
    runs: scale(model.runs),
    tokens: scale(model.tokens),
    cost: model.cost * days / 7,
    change: { runs: scale(model.change.runs), tokens: scale(model.change.tokens) },
    daily: model.daily.slice(0, days).map(value => Math.round(value * 1000)),
  }));
}

export function compact(value: number) {
  if (value >= 1000000) return Number((value / 1000000).toFixed(1)) + "M";
  if (value >= 1000) return Number((value / 1000).toFixed(1)) + "k";
  return String(Math.round(value));
}

export const money = (value: number) => "$" + (value < 10 ? value.toFixed(2) : compact(value));

export function downloadUsage(models: UsageModel[]) {
  const rows = [
    ["模型", "厂商", "运行次数", "Token 用量", "费用 (USD)", "成功率", "最近使用"],
    ...models.map(m => [m.name, m.maker, m.runs, m.tokens, m.cost.toFixed(2), m.success + "%", m.lastUsed]),
  ];
  const csv = rows.map(row => row.map(cell => '"' + String(cell).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  link.download = "model-usage.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}
