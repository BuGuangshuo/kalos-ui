import { hoverCardDemoCss } from "@/components/hover-card-demo-styles";

export function hoverCardActivityExample(source: string) {
  return source
    .replace("@/registry/kalos/", "@/components/ui/")
    .replace('import { hoverCardDemoCss } from "@/components/hover-card-demo-styles";', `const hoverCardDemoCss = ${JSON.stringify(hoverCardDemoCss)};`);
}
