import { blocks } from "@/lib/blocks";
import { catalog } from "@/lib/catalog";

export const libraryTypes = ["Agent", "Blocks", "Components"] as const;
export type LibraryType = (typeof libraryTypes)[number];

const blockSlugs = new Set<string>(["kalos-breakdown-chart", "kalos-usage-meter"]);

const promotedAgentSlugs = new Set<string>(["agent-overview"]);

const agentSlugs = new Set<string>([
  "kalos-ai-answer",
  "kalos-thinking-state",
  "kalos-response-stream",
  "kalos-cost-waterfall",
  "kalos-context-map",
  "kalos-memory-graph",
  "kalos-workflow-run-timeline",
  "kalos-inline-diff",
  "kalos-reasoning-summary",
  "kalos-rate-limit-planner",
  "kalos-model-picker-crew",
  "kalos-agent-crew",
  "kalos-agent-board",
  "kalos-agent-plan",
  "kalos-agent-steering",
  "kalos-agent-cursor",
  "kalos-collaboration-stream",
  "kalos-context-compaction",
  "kalos-context-window",
  "kalos-decision-card",
  "kalos-permission-request",
]);

export const typeLabel = (type: LibraryType | "All") => (type === "All" ? "全部" : type === "Components" ? "组件" : type);
export const typeHref = (type: LibraryType) => `/components/type/${type.toLowerCase()}`;
export const libraryTypeFromSlug = (slug: string) => libraryTypes.find((type) => type.toLowerCase() === slug);

const byEnglish = (a: { english: string }, b: { english: string }) => a.english.localeCompare(b.english, "en");

const sortedItems = [
  ...catalog.map((item) => ({ ...item, type: (blockSlugs.has(item.slug) ? "Blocks" : agentSlugs.has(item.slug) ? "Agent" : "Components") as "Agent" | "Blocks" | "Components" })),
  ...blocks.map(({ slug, english, title, description }) => ({
    slug,
    english,
    title,
    description,
    category: "Block" as const,
    type: (promotedAgentSlugs.has(slug) ? "Agent" : "Blocks") as "Agent" | "Blocks" | "Components",
  })),
].sort(byEnglish);

// 智能体概览排在 Agent 分组首位，其余条目保持按英文名排序。
const firstAgent = sortedItems.findIndex((item) => item.type === "Agent");
const overviewIndex = sortedItems.findIndex((item) => item.slug === "agent-overview");
if (firstAgent >= 0 && overviewIndex > firstAgent) {
  const [overview] = sortedItems.splice(overviewIndex, 1);
  sortedItems.splice(firstAgent, 0, overview);
}

export const libraryItems = sortedItems;

export function filterLibraryItems(query: string) {
  const term = query.trim().toLowerCase();
  return libraryItems.filter(({ title, english, description, category, slug, type }) =>
    `${title} ${english} ${description} ${category} ${type} ${slug}`.toLowerCase().includes(term),
  );
}
