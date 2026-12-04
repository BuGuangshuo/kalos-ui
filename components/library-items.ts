import { blocks } from "@/lib/blocks";
import { catalog } from "@/lib/catalog";

export const libraryTypes = ["Agent", "Blocks", "Components"] as const;
export type LibraryType = (typeof libraryTypes)[number];

const blockSlugs = new Set<string>(["kalos-breakdown-chart", "kalos-usage-meter"]);

const agentSlugs = new Set<string>([
  "kalos-ai-answer",
  "kalos-thinking-state",
  "kalos-response-stream",
  "kalos-collaboration-stream",
  "kalos-context-window",
  "kalos-decision-card",
  "kalos-permission-request",
]);

export const typeLabel = (type: LibraryType | "All") => (type === "Components" ? "组件" : type);
export const typeHref = (type: LibraryType) => `/components/type/${type.toLowerCase()}`;
export const libraryTypeFromSlug = (slug: string) => libraryTypes.find((type) => type.toLowerCase() === slug);

const byEnglish = (a: { english: string }, b: { english: string }) => a.english.localeCompare(b.english, "en");

export const libraryItems = [
  ...catalog.map((item) => ({ ...item, type: (blockSlugs.has(item.slug) ? "Blocks" : agentSlugs.has(item.slug) ? "Agent" : "Components") as "Agent" | "Blocks" | "Components" })),
  ...blocks.map(({ slug, english, title, description }) => ({ slug, english, title, description, category: "Block" as const, type: "Blocks" as const })),
].sort(byEnglish);

export function filterLibraryItems(query: string) {
  const term = query.trim().toLowerCase();
  return libraryItems.filter(({ title, english, description, category, slug, type }) =>
    `${title} ${english} ${description} ${category} ${type} ${slug}`.toLowerCase().includes(term),
  );
}
