import { readFile } from "node:fs/promises";
import path from "node:path";
import tokens from "@/design/tokens.json";
import sitePackage from "@/package.json";
import { sidebarTemplates, landingPageSvhitTemplate, landingPageAction5ProTemplate, landingPageIMCTemplate, dashboardUsageTemplate, aiChatStartTemplate, agentAssistantOverviewTemplate, agentPromptExplorerTemplate, aiChatDoubleSidebarTemplate, agentThreadTemplate, dashboardCardTemplate, dashboardMailInboxTemplate, dashboardTaskBoardTemplate, dashboardDatabaseTemplate, dashboardTableTemplate, agentWorkflowBuilderTemplate, agentAiWorkflowBuilderTemplate, agentAgentRunTemplate, dashboardMixATemplate, dashboardMixBTemplate, dashboardAnalyticsTemplate } from "@/lib/templates";
import { templateSourceFile } from "@/lib/template-source";

export type TemplateFile = { path: string; content: string };

const projectRoot = process.cwd();
function standalonePackage(files: TemplateFile[], slug = dashboardAnalyticsTemplate.slug) {
  const packages = new Set(["react", "react-dom", "next"]);
  // Read bare module specifiers from the same source the user will copy. CSS font
  // imports and scoped-package subpaths resolve to their own npm package.
  const imports = /(?:\bfrom\s+|\bimport\s*(?:\(\s*)?|@import\s+)["']([^"']+)["']/g;
  for (const file of files) {
    if (!/\.(?:tsx?|css)$/.test(file.path)) continue;
    for (const match of file.content.matchAll(imports)) {
      const specifier = match[1];
      if (specifier.startsWith(".") || specifier.startsWith("@/") || specifier.startsWith("node:")) continue;
      const parts = specifier.split("/");
      const name = specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
      // Type-only modules such as geojson may exist solely as @types packages.
      packages.add(name);
    }
  }
  const dependencies = Object.entries(sitePackage.dependencies).filter(([name]) => packages.has(name));
  const devDependencies = Object.entries(sitePackage.devDependencies).filter(([name]) =>
    ["@tailwindcss/turbopack", "@types/node", "@types/react", "@types/react-dom", "tailwindcss", "typescript"].includes(name) ||
    (name.startsWith("@types/") && packages.has(name.slice("@types/".length)))
  );
  return JSON.stringify({
    name: slug,
    version: "0.1.0",
    private: true,
    type: "module",
    scripts: { dev: "next dev", build: "next build", start: "next start" },
    dependencies: Object.fromEntries(dependencies),
    devDependencies: Object.fromEntries(devDependencies),
    engines: sitePackage.engines,
  }, null, 2) + "\n";
}

const colorVariables = (colors: typeof tokens.light) =>
  Object.entries(colors).map(([name, value]) => `  --${name}: ${value};`).join("\n");

const standaloneStyles = `@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:where(.dark, .dark *));

:root {
  --radius: ${tokens.radius.lg}px;
${colorVariables(tokens.light)}
}

.dark {
${colorVariables(tokens.dark)}
}

@theme inline {
${Object.keys(tokens.light).map(name => `  --color-${name}: var(--${name});`).join("\n")}
  --color-ring: var(--foreground);
  --font-sans: ${tokens.font.fallback};
  --font-heading: var(--font-sans);
  --font-mono: ${tokens.font.code};
  --text-sm: 13px;
  --text-sm--line-height: 20px;
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background font-sans text-[13px] text-foreground antialiased; }
  button:not(:disabled), a { cursor: pointer; }
  ::selection { background: var(--selection-background); color: var(--selection-foreground); }
}
`;

const rootLayout = `import type { ReactNode } from "react";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body>
        <main>{children}</main>
      </body>
    </html>
  );
}
`;

const homePage = (template: typeof dashboardAnalyticsTemplate) => `import { ${template.componentName} } from "@/components/templates/${template.slug}";

export default function Home() {
  return <${template.componentName} />;
}
`;

const standaloneConfig = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
`;

async function standaloneFiles(files: TemplateFile[], template: typeof dashboardAnalyticsTemplate) {
  const standalone = await Promise.all([
    readFile(path.join(projectRoot, "lib/utils.ts"), "utf8").then(content => ({ path: "lib/utils.ts", content })),
    readFile(path.join(projectRoot, "public/icon.svg"), "utf8").then(content => ({ path: "app/icon.svg", content })),
    readFile(path.join(projectRoot, "tsconfig.json"), "utf8").then(content => ({ path: "tsconfig.json", content })),
  ]);
  files.push(...standalone,
    { path: "app/layout.tsx", content: rootLayout },
    { path: "app/page.tsx", content: homePage(template) },
    { path: "app/globals.css", content: standaloneStyles },
    { path: "next.config.ts", content: standaloneConfig },
  );
  return [...files, { path: "package.json", content: standalonePackage(files, template.slug) }];
}

export async function getDashboardAnalyticsSourceFiles(complete = false): Promise<TemplateFile[]> {
  const { default: item } = await import("@/public/r/base-ui/kalos-dashboard-analytics.json");
  // Show the same files as shadcn add, using the default standalone project's aliases.
  const files = item.files.map(templateSourceFile);
  if (complete) return standaloneFiles(files, dashboardAnalyticsTemplate);
  return files.filter(file => file.path !== "components/kalos-ui/LICENSE");
}

const sharedShellItems = {
  "sidebar-automation": { template: sidebarTemplates[0], load: () => import("@/public/r/base-ui/kalos-sidebar-automation.json") },
  "sidebar-platform": { template: sidebarTemplates[1], load: () => import("@/public/r/base-ui/kalos-sidebar-platform.json") },
  "sidebar-research": { template: sidebarTemplates[2], load: () => import("@/public/r/base-ui/kalos-sidebar-research.json") },
  "sidebar-support": { template: sidebarTemplates[3], load: () => import("@/public/r/base-ui/kalos-sidebar-support.json") },
  "sidebar-agent-ops": { template: sidebarTemplates[4], load: () => import("@/public/r/base-ui/kalos-sidebar-agent-ops.json") },
  "landing-page-svhit": { template: landingPageSvhitTemplate, load: () => import("@/public/r/base-ui/kalos-landing-page-svhit.json") },
  "landing-page-action5-pro": { template: landingPageAction5ProTemplate, load: () => import("@/public/r/base-ui/kalos-landing-page-action5-pro.json") },
  "landing-page-imc": { template: landingPageIMCTemplate, load: () => import("@/public/r/base-ui/kalos-landing-page-imc.json") },
  "dashboard-usage": { template: dashboardUsageTemplate, load: () => import("@/public/r/base-ui/kalos-dashboard-usage.json") },
  "dashboard-mix-a": { template: dashboardMixATemplate, load: () => import("@/public/r/base-ui/kalos-dashboard-mix-a.json") },
  "dashboard-mix-b": { template: dashboardMixBTemplate, load: () => import("@/public/r/base-ui/kalos-dashboard-mix-b.json") },
  "aichat-start": { template: aiChatStartTemplate, load: () => import("@/public/r/base-ui/kalos-aichat-start.json") },
  "agent-assistant-overview": { template: agentAssistantOverviewTemplate, load: () => import("@/public/r/base-ui/kalos-agent-assistant-overview.json") },
  "agent-prompt-explorer": {
    template: agentPromptExplorerTemplate,
    load: () => import("@/public/r/base-ui/kalos-agent-prompt-explorer.json"),
  },
  "aichat-double-sidebar": { template: aiChatDoubleSidebarTemplate, load: () => import("@/public/r/base-ui/kalos-aichat-double-sidebar.json") },
  "agent-thread": { template: agentThreadTemplate, load: () => import("@/public/r/base-ui/kalos-agent-thread.json") },
  "dashboard-card": { template: dashboardCardTemplate, load: () => import("@/public/r/base-ui/kalos-dashboard-card.json") },
  "dashboard-task-board": {
    template: dashboardTaskBoardTemplate,
    load: () => import("@/public/r/base-ui/kalos-dashboard-task-board.json"),
  },
  "dashboard-database": {
    template: dashboardDatabaseTemplate,
    load: () => import("@/public/r/base-ui/kalos-dashboard-database.json"),
  },
  "dashboard-mail-inbox": {
    template: dashboardMailInboxTemplate,
    load: () => import("@/public/r/base-ui/kalos-dashboard-mail-inbox.json"),
  },
  "dashboard-table": { template: dashboardTableTemplate, load: () => import("@/public/r/base-ui/kalos-dashboard-table.json") },
  "agent-workflow-builder": { template: agentWorkflowBuilderTemplate, load: () => import("@/public/r/base-ui/kalos-agent-workflow-builder.json") },
  "agent-ai-workflow-builder": { template: agentAiWorkflowBuilderTemplate, load: () => import("@/public/r/base-ui/kalos-agent-ai-workflow-builder.json") },
  "agent-agent-run": { template: agentAgentRunTemplate, load: () => import("@/public/r/base-ui/kalos-agent-agent-run.json") },
};

/** Include the shared shell after the template's own files. */
export async function getShellSourceFiles(slug: keyof typeof sharedShellItems, complete = false): Promise<TemplateFile[]> {
  const { template, load } = sharedShellItems[slug];
  const { default: item } = await load();
  const files = item.files.map(templateSourceFile);
  if (complete) return standaloneFiles(files, template);
  if (template.category === "Agent" || template.category === "Dashboard" || slug.startsWith("sidebar-")) return files.filter(file => file.path !== "components/kalos-ui/LICENSE");
  return files.filter(file => file.path.startsWith("components/templates/") && !file.path.includes("/licenses/"));
}

export const getAiChatSourceFiles = getShellSourceFiles;
