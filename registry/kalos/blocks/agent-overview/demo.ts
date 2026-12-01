import type { ActivityDay, ActivityTool } from "./tool-activity";
import type { BudgetModel, BudgetRun } from "./token-budget";
import type { LatencyPoint } from "./latency-range";
import type { TimeSlice } from "./time-split";

const MINUTE = 60_000;
const cycleSize = 98;
const runLength = 14_000;
const runLoop = 17_500;
export const runTook = 846_000;

// Repeatable noise keeps the sample identical between renders and visits.
const noise = (seed: number) => {
  const value = Math.sin(seed * 9301 + 49297) * 233280;
  return value - Math.floor(value);
};

export const demoTools: ActivityTool[] = [
  { id: "search", name: "Web search" },
  { id: "code", name: "Code runner" },
  { id: "browser", name: "Browser" },
  { id: "email", name: "Email" },
  { id: "db", name: "Database" },
];
const usage = [0.85, 0.7, 0.5, 0.3, 0.55];
const peak = [90, 60, 40, 12, 30];
const history: ActivityDay[] = Array.from({ length: 13 }, (_, day) => ({
  label: String(13 + day),
  counts: Object.fromEntries(
    demoTools.map((tool, index) => [
      tool.id,
      noise(day * 7 + index) < usage[index] ? Math.round(peak[index] * (0.3 + noise(day * 11 + index + 3))) : 0,
    ]),
  ),
}));
const todayCalls = ["search", "search", "code", "search", "db", "code", "search", "browser", "code", "search", "db", "search", "code", "browser", "search"];

export const demoModels: BudgetModel[] = [
  { id: "opus", name: "Opus 5.5" },
  { id: "gpt", name: "GPT-5" },
  { id: "gemini", name: "Gemini Pro" },
  { id: "haiku", name: "Haiku 5.5" },
];
const modelMix = ["opus", "gpt", "opus", "gemini", "haiku", "opus", "gpt", "haiku"];

function demoRun(index: number): BudgetRun {
  const model = modelMix[Math.floor(noise(index + 7) * modelMix.length)];
  const base = model === "haiku" ? 60_000 : model === "opus" ? 150_000 : 120_000;
  const spike = noise(index + 31) > 0.86 ? 120_000 + noise(index + 3) * 60_000 : 0;
  return { id: `r${index}`, label: `Run #${1200 + index}`, model, tokens: Math.round(base + noise(index) * 80_000 + spike) };
}

function demoHour(index: number): LatencyPoint {
  const hour = index % 24;
  const busy = Math.exp(-((hour - 13) ** 2) / 14);
  const p50 = 620 + busy * 420 + noise(index) * 180;
  const p95 = p50 + 900 + busy * 900 + noise(index + 40) * 500 + (hour === 15 ? 1400 : 0);
  return { label: String(hour).padStart(2, "0"), p50: Math.round(p50), p95: Math.round(p95), runs: Math.round(180 + busy * 640 + noise(index + 80) * 90) };
}

/** Sample data for one beat (every 700ms) of the live preview. */
export function demoFrame(beat: number) {
  const calls = beat % cycleSize;
  const today: Record<string, number> = {};
  for (let index = 0; index < Math.min(calls, todayCalls.length * 6); index++) {
    const tool = todayCalls[index % todayCalls.length];
    today[tool] = (today[tool] ?? 0) + 4;
  }
  const week = Math.floor(beat / 2) % 60;
  const waiting = week % 10 >= 7;
  const pause = waiting ? (week % 10) - 6 : 0;
  const slices: TimeSlice[] = [
    { id: "work", label: "Working", ms: 88_080_000 + week * 7 * MINUTE - pause * 7 * MINUTE },
    { id: "tools", label: "Tool calls", ms: 22_320_000 + week * 3 * MINUTE },
    { id: "wait", label: "Waiting on you", ms: 38_460_000 + Math.floor(week / 10) * 18 * MINUTE + pause * 6 * MINUTE },
    { id: "idle", label: "Idle", ms: 13_140_000 },
  ];
  const firstRun = Math.floor(beat / 3) % 200;
  const firstHour = 3 + (Math.floor(beat / 4) % 24);
  return {
    days: [...history, { label: "26", counts: today }],
    slices,
    live: !waiting,
    runs: Array.from({ length: 26 }, (_, index) => demoRun(firstRun + index)),
    points: Array.from({ length: 16 }, (_, index) => demoHour(firstHour + index)),
  };
}

/** Transit progress eases in and out, then rests on “Done” before the next run. */
export function demoTransit(elapsed: number) {
  const phase = elapsed % runLoop;
  const done = phase >= runLength;
  const linear = Math.min(1, phase / runLength);
  const progress = done ? 1 : linear - Math.sin(linear * Math.PI) * 0.06;
  return { done, progress, now: 520 + ((elapsed % 20_000) / 20_000) * 100 };
}
