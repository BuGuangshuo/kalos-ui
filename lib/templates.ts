import { previewModes, threadPreviewModes, type TemplatePreviewMode } from "./template-preview-modes.ts";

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
  modes: readonly TemplatePreviewMode[];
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
  modes: previewModes,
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
  modes: previewModes,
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
  modes: ["data", "loading"],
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
  title: "双侧边栏AI对话",
  componentName: "KalosAiChat02",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/ai-chat-02/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/ai-chat-02/index.tsx" },
  },
};

export const aiChat03Template: Template = {
  slug: "ai-chat-03",
  category: "AI Chat",
  href: "/templates/ai-chat-03",
  previewHref: "/templates/ai-chat-03/preview",
  english: "AI-Chat-03",
  title: "智能体会话",
  componentName: "KalosAiChat03",
  modes: threadPreviewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/ai-chat-03/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/ai-chat-03/index.tsx" },
  },
};

export const templates = [dashboardTemplate, dashboard02Template, aiChat01Template, aiChat02Template, aiChat03Template] as const;

// 模版首页每个类型只展示一个代表模版
export const featuredTemplates = [dashboard02Template, aiChat01Template] as const;
