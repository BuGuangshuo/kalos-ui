export type TemplateSourceView = { scope: string; file: string };
export type TemplateSources = {
  defaultPage: string;
  pages: Readonly<Record<string, TemplateSourceView>>;
  fallback: TemplateSourceView;
};

type Template = {
  slug: string;
  category: string;
  href: string;
  previewHref: string;
  english: string;
  title: string;
  description?: string;
  componentName: string;
  sources: TemplateSources;
};

const slug = "dashboard-01";
const dashboardHref = `/templates/${slug}`;
const components = `components/templates/${slug}`;

export const dashboardTemplate: Template = {
  slug,
  category: "仪表盘",
  href: dashboardHref,
  previewHref: `${dashboardHref}/preview`,
  english: slug,
  title: "基础仪表盘",
  componentName: "KalosDashboard01",
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: `${components}/overview/overview.tsx` } },
    fallback: { scope: "empty", file: `${components}/empty-page.tsx` },
  },
};

export const dashboard02Template: Template = {
  slug: "dashboard-02",
  category: "仪表盘",
  href: "/templates/dashboard-02",
  previewHref: "/templates/dashboard-02/preview",
  english: "dashboard-02",
  title: "收入分析仪表盘",
  componentName: "KalosDashboard02",
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-02/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-02/index.tsx" },
  },
};

export const aiChat01Template: Template = {
  slug: "ai-chat-01",
  category: "AI Chat",
  href: "/templates/ai-chat-01",
  previewHref: "/templates/ai-chat-01/preview",
  english: "AI-Chat-01",
  title: "助手首页",
  componentName: "KalosAiChat01",
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/ai-chat-01/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/ai-chat-01/index.tsx" },
  },
};

export const aiChat02Template: Template = {
  slug: "ai-chat-02",
  category: "AI Chat",
  href: "/templates/ai-chat-02",
  previewHref: "/templates/ai-chat-02/preview",
  english: "AI-Chat-02",
  title: "图标栏对话工作台",
  componentName: "KalosAiChat02",
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/ai-chat-02/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/ai-chat-02/index.tsx" },
  },
};

export const templates = [dashboardTemplate, dashboard02Template, aiChat01Template, aiChat02Template] as const;
