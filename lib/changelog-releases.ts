type Release = {
  releasedOn: string | null;
  newComponents: readonly string[];
};

// Keep releases newest first. Set releasedOn after verifying the production deployment.
export const changelogReleases = {
  "1.5.0": { releasedOn: "2026-12-30", newComponents: [] },
  "1.4.0": { releasedOn: "2026-12-29", newComponents: [] },
  "1.3.0": { releasedOn: "2026-12-22", newComponents: [] },
  "1.2.0": { releasedOn: "2026-12-17", newComponents: ["kalos-inline-diff", "kalos-cost-waterfall", "kalos-model-picker-crew", "kalos-rate-limit-planner", "kalos-reasoning-summary", "kalos-workflow-run-timeline", "kalos-context-map", "kalos-memory-graph"] },
  "1.1.0": { releasedOn: "2026-12-16", newComponents: ["kalos-agent-crew", "kalos-agent-board", "kalos-agent-cursor", "kalos-agent-plan", "kalos-agent-steering", "kalos-context-compaction"] },
  "1.0.2": { releasedOn: "2026-12-15", newComponents: [] },
  "1.0.1": { releasedOn: "2026-12-14", newComponents: [] },
  "1.0.0": { releasedOn: "2026-12-11", newComponents: ["kalos-file-diff", "before-after-slider"] },
  "0.3.30": { releasedOn: "2026-12-09", newComponents: [] },
  "0.3.13": { releasedOn: "2026-12-04", newComponents: ["kalos-file-tree"] },
  "0.3.12": { releasedOn: "2026-12-02", newComponents: [] },
  "0.3.11": { releasedOn: "2026-12-01", newComponents: ["agent-overview"] },
  "0.3.10": { releasedOn: "2026-11-27", newComponents: ["kalos-breadcrumb", "kalos-empty-state"] },
  "0.3.8": {
    releasedOn: "2026-11-24",
    newComponents: [
      "kalos-thinking-state",
      "kalos-breakdown-chart",
      "pricing-plans",
      "logo-marquee",
      "invoice-credit",
      "testimonial-wall",
      "task-board",
    ],
  },
  "0.3.7": { releasedOn: "2026-11-23", newComponents: ["kalos-permission-request", "kalos-response-stream", "kalos-collaboration-stream", "kalos-usage-meter"] },
  "0.3.6": { releasedOn: "2026-11-19", newComponents: ["kalos-ai-answer", "kalos-context-window", "kalos-decision-card"] },
  "0.3.5": {
    releasedOn: "2026-11-18",
    newComponents: [
      "kalos-stepper-form",
      "kalos-otp-input",
      "kalos-color-picker",
      "kalos-dropzone",
      "kalos-combobox",
      "kalos-toast",
      "kalos-text-area",
      "kalos-drawer",
      "kalos-notification",
    ],
  },
  "0.3.4": { releasedOn: "2026-11-16", newComponents: [] },
  "0.3.3": { releasedOn: "2026-11-16", newComponents: ["kalos-pagination"] },
  "0.3.2": { releasedOn: "2026-11-16", newComponents: [] },
  "0.3.1": {
    releasedOn: "2026-11-13",
    newComponents: [
      "kalos-date-picker",
      "kalos-date-range-picker",
      "kalos-time-picker",
      "kalos-skeleton",
      "kalos-spinner",
      "kalos-table",
      "kalos-dropdown-menu",
      "kalos-number-input",
      "kalos-hover-card",
      "kalos-tooltip",
    ],
  },
} satisfies Record<string, Release>;

export function getNewComponentSlugs(releases: Readonly<Record<string, Release>>) {
  const release = Object.values(releases).find(({ releasedOn, newComponents }) => releasedOn && newComponents.length > 0);
  return new Set(release?.newComponents);
}

export const newComponentSlugs = getNewComponentSlugs(changelogReleases);
