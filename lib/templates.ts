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
  floatingPreview?: boolean;
  modes: readonly TemplatePreviewMode[];
  sources: TemplateSources;
};

export const dashboardAnalyticsTemplate: Template = {
  slug: "dashboard-analytics",
  category: "Dashboard",
  href: "/templates/dashboard-analytics",
  previewHref: "/templates/dashboard-analytics/preview",
  english: "Dashboard/Analytics",
  title: "分析概览",
  description: "侧栏可收起，命令面板支持键盘检索；指标卡、趋势图与排行列表自上而下排布，浅色与深色主题即时切换。",
  componentName: "KalosDashboardAnalytics",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-analytics/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-analytics/index.tsx" },
  },
};

export const dashboardUsageTemplate: Template = {
  slug: "dashboard-usage",
  category: "Dashboard",
  href: "/templates/dashboard-usage",
  previewHref: "/templates/dashboard-usage/preview",
  english: "Dashboard/Usage",
  title: "模型用量",
  description: "查看 Token 用量预测和智能体排名，跟踪工作流运行进度。",
  componentName: "KalosDashboardUsage",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-usage/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-usage/index.tsx" },
  },
};

export const dashboardMixATemplate: Template = {
  slug: "dashboard-mix-a",
  category: "Dashboard",
  href: "/templates/dashboard-mix-a",
  previewHref: "/templates/dashboard-mix-a/preview",
  english: "Dashboard/Mix-A",
  title: "混合仪表盘-A",
  description: "时间段切换后图表与明细同步刷新；图例可点选组合趋势，点击表格行聚焦单个系列，加载时保留占位。",
  componentName: "KalosDashboardMixA",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-mix-a/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-mix-a/index.tsx" },
  },
};

export const dashboardMixBTemplate: Template = {
  slug: "dashboard-mix-b",
  category: "Dashboard",
  href: "/templates/dashboard-mix-b",
  previewHref: "/templates/dashboard-mix-b/preview",
  english: "Dashboard/Mix-B",
  title: "混合仪表盘-B",
  description: "对比各版本的通过率，逐条审阅提示词改动。重新运行评测时可跟踪每条测试用例的输出、评分与耗时。",
  componentName: "KalosDashboardMixB",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-mix-b/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-mix-b/index.tsx" },
  },
};

export const dashboardCardTemplate: Template = {
  slug: "dashboard-card",
  category: "Dashboard",
  href: "/templates/dashboard-card",
  previewHref: "/templates/dashboard-card/preview",
  english: "Dashboard/Card",
  title: "卡片列表",
  description: "状态筛选与卡片、列表视图即时切换，列表支持分页；点开条目在右侧详情中查看，新建表单以对话框打开。",
  componentName: "KalosDashboardCard",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-card/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-card/index.tsx" },
  },
};

export const dashboardTableTemplate: Template = {
  slug: "dashboard-table",
  category: "Dashboard",
  href: "/templates/dashboard-table",
  previewHref: "/templates/dashboard-table/preview",
  english: "Dashboard/Table",
  title: "表格管理",
  description: "标准后台系统表格页，支持分页与列排序；支持双击单元格内联编辑，拖选区域批量复制粘贴；新建与编辑可呼出表单 Dialog 完成操作。",
  componentName: "KalosDashboardTable",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/dashboard-table/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/dashboard-table/index.tsx" },
  },
};

export const aiChatStartTemplate: Template = {
  slug: "aichat-start",
  category: "Agent",
  href: "/templates/aichat-start",
  previewHref: "/templates/aichat-start/preview",
  english: "AIChat/Start",
  title: "助手首页",
  description: "输入框配合快捷操作发起对话，生成内容在右侧工作区并排展开，输入区支持附件。",
  componentName: "KalosAiChatStart",
  modes: ["data", "loading"],
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/aichat-start/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/aichat-start/index.tsx" },
  },
};

export const aiChatDoubleSidebarTemplate: Template = {
  slug: "aichat-double-sidebar",
  category: "Agent",
  href: "/templates/aichat-double-sidebar",
  previewHref: "/templates/aichat-double-sidebar/preview",
  english: "AIChat/DoubleSidebar",
  title: "双侧边栏AI对话",
  description: "左侧会话列表切换对话，回复内联展示工具调用，右侧编辑器同时打开生成的文件，两侧可独立滚动。",
  componentName: "KalosAiChatDoubleSidebar",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/aichat-double-sidebar/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/aichat-double-sidebar/index.tsx" },
  },
};

export const agentThreadTemplate: Template = {
  slug: "agent-thread",
  category: "Agent",
  href: "/templates/agent-thread",
  previewHref: "/templates/agent-thread/preview",
  english: "Agent/Thread",
  title: "智能体会话",
  description: "回复内展示工具调用与任务进度，任务抽屉收拢待决定的步骤，可前后翻阅后作答；输入区支持附件与语音听写。",
  componentName: "KalosAgentThread",
  modes: threadPreviewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/agent-thread/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/agent-thread/index.tsx" },
  },
};

export const agentWorkflowBuilderTemplate: Template = {
  slug: "agent-workflow-builder",
  category: "Agent",
  href: "/templates/agent-workflow-builder",
  previewHref: "/templates/agent-workflow-builder/preview",
  english: "Agent/WorkflowBuilder",
  title: "工作流编辑器",
  description: "节点列表拖入画布并连线，设置与运行面板可调整高度；试运行按顺序高亮节点，画布支持缩放、搜索和评论。",
  componentName: "KalosAgentWorkflowBuilder",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/agent-workflow-builder/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/agent-workflow-builder/index.tsx" },
  },
};

export const agentAiWorkflowBuilderTemplate: Template = {
  slug: "agent-ai-workflow-builder",
  category: "Agent",
  href: "/templates/agent-ai-workflow-builder",
  previewHref: "/templates/agent-ai-workflow-builder/preview",
  english: "Agent/AI-WorkflowBuilder",
  title: "对话式工作流",
  description: "对话逐步驱动画布生成，选中节点可核对输入与输出；确认后在结果视图中查看，对话与画布保持同步。",
  componentName: "KalosAgentAiWorkflowBuilder",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/agent-ai-workflow-builder/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/agent-ai-workflow-builder/index.tsx" },
  },
};

export const agentAgentRunTemplate: Template = {
  slug: "agent-agent-run",
  category: "Agent",
  href: "/templates/agent-agent-run",
  previewHref: "/templates/agent-agent-run/preview",
  english: "Agent/Agent-Run",
  title: "智能体协作",
  description: "多个智能体在画布上分工协作，连线标出任务流转；连接申请和失败重试可在智能体卡片或步骤详情中直接处理，完成前可选择发送或保留草稿。",
  componentName: "KalosAgentAgentRun",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/agent-agent-run/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/agent-agent-run/index.tsx" },
  },
};

export const templates = [
  dashboardAnalyticsTemplate,
  dashboardUsageTemplate,
  dashboardMixATemplate,
  dashboardMixBTemplate,
  dashboardCardTemplate,
  dashboardTableTemplate,
  aiChatStartTemplate,
  aiChatDoubleSidebarTemplate,
  agentThreadTemplate,
  agentWorkflowBuilderTemplate,
  agentAiWorkflowBuilderTemplate,
  agentAgentRunTemplate,
] as const;

// 模版首页每个类型只展示一个代表模版
export const featuredTemplates = [dashboardUsageTemplate, aiChatStartTemplate] as const;
