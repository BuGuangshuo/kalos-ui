export const previewModes = ["data", "loading", "empty"] as const;
export const threadPreviewModes = ["live", "decision", "scrolled", "offline", "uploading", "dictating", "away", "error", "loading"] as const;
export type ThreadPreviewMode = (typeof threadPreviewModes)[number];
export type TemplatePreviewMode = (typeof previewModes)[number] | ThreadPreviewMode;

export const previewModeLabels = {
  data: "Data",
  loading: "Loading",
  empty: "Empty",
  live: "Live",
  decision: "Decision",
  scrolled: "Scrolled up",
  offline: "Offline",
  uploading: "Uploading",
  dictating: "Dictating",
  away: "Away summary",
  error: "Error",
} satisfies Record<TemplatePreviewMode, string>;

export function isPreviewMode(value: unknown, supported: readonly TemplatePreviewMode[]): value is TemplatePreviewMode {
  return supported.some(mode => mode === value);
}
