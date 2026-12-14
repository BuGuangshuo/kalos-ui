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
  floatingPreview?: boolean;
  sources: TemplateSources;
};

export const dashboardTemplate: Template = {
  slug: "dashboard-01",
  category: "仪表盘",
  href: "/templates/dashboard-01",
  previewHref: "/templates/dashboard-01/preview",
  english: "dashboard-01",
  title: "仪表盘",
  componentName: "KalosDashboard01",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-01/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-01/index.tsx" },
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

export const aiChat04Template: Template = {
  slug: "ai-chat-04",
  category: "AI Chat",
  href: "/templates/ai-chat-04",
  previewHref: "/templates/ai-chat-04/preview",
  english: "AI-Chat-04",
  title: "智能体管理",
  componentName: "KalosAiChat04",
  floatingPreview: true,
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/ai-chat-04/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/ai-chat-04/index.tsx" },
  },
};

export const aiChat05Template: Template = {
  slug: "ai-chat-05",
  category: "AI Chat",
  href: "/templates/ai-chat-05",
  previewHref: "/templates/ai-chat-05/preview",
  english: "AI-Chat-05",
  title: "工作流编辑器",
  componentName: "KalosAiChat05",
  floatingPreview: true,
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/ai-chat-05/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/ai-chat-05/index.tsx" },
  },
};

export const templates = [
  dashboardTemplate,
  aiChat01Template,
  aiChat02Template,
  aiChat03Template,
  aiChat04Template,
  aiChat05Template,
] as const;

// 模版首页每个类型只展示一个代表模版
export const featuredTemplates = [dashboardTemplate, aiChat01Template] as const;
