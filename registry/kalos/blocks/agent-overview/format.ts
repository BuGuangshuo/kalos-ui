export const finite = (value: number | undefined): value is number => value !== undefined && Number.isFinite(value);
export const positive = (value: number | undefined) => (finite(value) && value > 0 ? value : 0);
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
export const pad = (value: number) => String(value).padStart(2, "0");
export const grouped = (value: number) => value.toLocaleString("en-US");

// Counts stay exact up to 100k and switch to k / M after that.
export function compactCount(value: number) {
  if (value < 1e5) return grouped(value);
  if (value < 1e6) return `${Math.round(value / 1e3)}k`;
  return `${(value / 1e6).toFixed(value < 1e7 ? 2 : 1)}M`;
}

export function formatTokens(value: number) {
  if (!finite(value) || value < 0) return "–";
  if (value < 1e3) return String(Math.round(value));
  if (value < 1e6) return `${value < 1e4 ? (value / 1e3).toFixed(1) : Math.round(value / 1e3)}k`;
  return `${(value / 1e6).toFixed(value < 1e7 ? 1 : 0)}M`;
}

export function formatMs(value: number) {
  if (!finite(value) || value < 0) return "–";
  if (value < 1e3) return `${Math.round(value)}ms`;
  if (value < 6e4) return `${(value / 1e3).toFixed(value < 1e4 ? 1 : 0)}s`;
  return `${Math.round(value / 6e4)}m`;
}

/** Long durations: 45s, 12m 05s, 38h 48m, then days once hours reach `dayAfter`. */
export function formatDuration(ms: number | undefined, dayAfter = 100) {
  if (!finite(ms)) return "–";
  const seconds = Math.max(0, Math.round(ms / 1e3));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${pad(seconds % 60)}s`;
  const hours = Math.floor(minutes / 60);
  if (hours < dayAfter) return `${hours}h ${pad(minutes % 60)}m`;
  return dayAfter < 100
    ? `${Math.floor(hours / 24)}d ${hours % 24}h`
    : `${grouped(Math.floor(hours / 24))}d ${pad(hours % 24)}h`;
}

export const clock = (minutes: number) => {
  const value = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(value / 60))}:${pad(value % 60)}`;
};

export const span = (minutes: number) => {
  const value = Math.max(0, Math.round(minutes));
  return value < 60 ? `${value}m` : `${Math.floor(value / 60)}h ${pad(value % 60)}m`;
};

/** Value at the 90th percentile, so one outlier does not flatten the chart. */
export function upperValue(values: number[]) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))];
}

/** Show every nth label counted back from the newest, sized so labels never collide. */
export function labelEvery(labels: string[]) {
  const longest = labels.reduce((max, label) => Math.max(max, label.length), 0);
  return Math.max(2, Math.ceil((labels.length * (longest * 6 + 12)) / 100));
}
