import { readFile } from "node:fs/promises";
import path from "node:path";
import tokens from "@/design/tokens.json";
import sitePackage from "@/package.json";
import { aiChat01Template, aiChat02Template, aiChat03Template, dashboardTemplate, dashboard02Template } from "@/lib/templates";
import { templateSourceFile } from "@/lib/template-source";

export type TemplateFile = { path: string; content: string };

const projectRoot = process.cwd();
const templateDir = `components/templates/${dashboardTemplate.slug}/`;
type DashboardPageScope = "overview" | "empty";

function isPageSource(file: string, scope: DashboardPageScope) {
  if (file.startsWith(templateDir)) {
    const name = file.slice(templateDir.length);
    if (!name.includes("/")) return scope === "empty" || name !== "empty-page.tsx";
    return scope === "overview" && /^overview\/[^/]+$/.test(name) && !name.endsWith("stat-card-font.css");
  }
  return scope === "overview" && ["components/design-stack-table.tsx", "components/stack-brand-icons.tsx", "components/table-row-options.tsx"].includes(file);
}

function standalonePackage(files: TemplateFile[], slug = dashboardTemplate.slug) {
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
@import "@fontsource/roboto/latin-400.css";
@import "@fontsource/roboto/latin-500.css";
@import "@fontsource/roboto/latin-600.css";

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

const homePage = (template: typeof dashboardTemplate) => `import { ${template.componentName} } from "@/components/templates/${template.slug}";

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

async function standaloneFiles(files: TemplateFile[], template: typeof dashboardTemplate) {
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

export async function getDashboardSourceFiles(scope?: DashboardPageScope): Promise<TemplateFile[]> {
  const { default: item } = await import("@/public/r/base-ui/kalos-dashboard-01.json");
  // Show the same files as shadcn add, using the default standalone project's aliases.
  const files = item.files.map(templateSourceFile);
  if (scope) return files.filter(file => isPageSource(file.path, scope));
  return standaloneFiles(files, dashboardTemplate);
}

export async function getDashboard02SourceFiles(complete = false): Promise<TemplateFile[]> {
  const { default: item } = await import("@/public/r/base-ui/kalos-dashboard-02.json");
  const files = item.files.map(templateSourceFile);
  if (complete) return standaloneFiles(files, dashboard02Template);
  return files.filter(file => file.path.startsWith(`components/templates/${dashboard02Template.slug}/`) && !file.path.includes("/licenses/"));
}

const aiChatItems = {
  "ai-chat-01": { template: aiChat01Template, load: () => import("@/public/r/base-ui/kalos-ai-chat-01.json") },
  "ai-chat-02": { template: aiChat02Template, load: () => import("@/public/r/base-ui/kalos-ai-chat-02.json") },
  "ai-chat-03": { template: aiChat03Template, load: () => import("@/public/r/base-ui/kalos-ai-chat-03.json") },
};

/** The AI Chat templates: their own directory first, the shared chat shell after it. */
export async function getAiChatSourceFiles(slug: keyof typeof aiChatItems, complete = false): Promise<TemplateFile[]> {
  const { template, load } = aiChatItems[slug];
  const { default: item } = await load();
  const files = item.files.map(templateSourceFile);
  if (complete) return standaloneFiles(files, template);
  return files.filter(file => file.path.startsWith("components/templates/") && !file.path.includes("/licenses/"));
}
