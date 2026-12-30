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
  fixedTheme?: "dark" | "light";
  modes: readonly TemplatePreviewMode[];
  sources: TemplateSources;
};

export function scalesWithParent(template: Template) {
  return template.category === "Sidebar" || template.slug === "dashboard-mail-inbox";
}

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

export const dashboardMailInboxTemplate: Template = {
  slug: "dashboard-mail-inbox",
  category: "Dashboard",
  href: "/templates/dashboard-mail-inbox",
  previewHref: "/templates/dashboard-mail-inbox/preview",
  english: "Dashboard/MailInbox",
  title: "邮件收件箱",
  description: "按渠道或团队成员查看邮件，分配负责人、批量归档，在独立标签页中起草回复。",
  componentName: "KalosDashboardMailInbox",
  floatingPreview: true,
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: {
      overview: { scope: "overview", file: "components/templates/dashboard-mail-inbox/index.tsx" },
    },
    fallback: { scope: "overview", file: "components/templates/dashboard-mail-inbox/index.tsx" },
  },
};

export const dashboardTaskBoardTemplate: Template = {
  slug: "dashboard-task-board",
  category: "Dashboard",
  href: "/templates/dashboard-task-board",
  previewHref: "/templates/dashboard-task-board/preview",
  english: "Dashboard/TaskBoard",
  title: "任务看板",
  description: "拖动任务调整优先级，在看板与列表间切换，按标题或评论数排序。打开任务可分派负责人、跟踪子任务和评论。",
  componentName: "KalosDashboardTaskBoard",
  floatingPreview: true,
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: {
      overview: { scope: "overview", file: "components/templates/dashboard-task-board/index.tsx" },
    },
    fallback: { scope: "overview", file: "components/templates/dashboard-task-board/index.tsx" },
  },
};

export const dashboardDatabaseTemplate: Template = {
  slug: "dashboard-database",
  category: "Dashboard",
  href: "/templates/dashboard-database",
  previewHref: "/templates/dashboard-database/preview",
  english: "Dashboard/Database",
  title: "客户数据库",
  description: "按阶段和国家筛选企业，比较团队增长与匹配度，在右侧标签页切换查看企业档案和动态。",
  componentName: "KalosDashboardDatabase",
  floatingPreview: true,
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: {
      overview: { scope: "overview", file: "components/templates/dashboard-database/index.tsx" },
    },
    fallback: { scope: "overview", file: "components/templates/dashboard-database/index.tsx" },
  },
};

export const dashboardTableTemplate: Template = {
  slug: "dashboard-table",
  category: "Dashboard",
  href: "/templates/dashboard-table",
  previewHref: "/templates/dashboard-table/preview",
  english: "Dashboard/Table",
  title: "表格管理",
  description:
    "标准后台系统表格页，支持分页与列排序；支持双击单元格内联编辑，拖选区域批量复制粘贴；新建与编辑可呼出表单 Dialog 完成操作。",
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

export const agentAssistantOverviewTemplate: Template = {
  slug: "agent-assistant-overview",
  category: "Agent",
  href: "/templates/agent-assistant-overview",
  previewHref: "/templates/agent-assistant-overview/preview",
  english: "Agent/AssistantOverview",
  title: "助手概览",
  description: "按天查看对话活跃度和额度用量，继续最近的对话，或在工作区打开生成的文件。",
  componentName: "KalosAgentAssistantOverview",
  floatingPreview: true,
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/agent-assistant-overview/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/agent-assistant-overview/index.tsx" },
  },
};

export const agentPromptExplorerTemplate: Template = {
  slug: "agent-prompt-explorer",
  category: "Agent",
  href: "/templates/agent-prompt-explorer",
  previewHref: "/templates/agent-prompt-explorer/preview",
  english: "Agent/PromptExplorer",
  title: "提示词探索",
  description: "搜索提示词或输入网页地址，批量对比月搜索量、全年趋势和品牌提及率。",
  componentName: "KalosAgentPromptExplorer",
  floatingPreview: true,
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/agent-prompt-explorer/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/agent-prompt-explorer/index.tsx" },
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
  description:
    "多个智能体在画布上分工协作，连线标出任务流转；连接申请和失败重试可在智能体卡片或步骤详情中直接处理，完成前可选择发送或保留草稿。",
  componentName: "KalosAgentAgentRun",
  modes: previewModes,
  sources: {
    defaultPage: "overview",
    pages: { overview: { scope: "overview", file: "components/templates/agent-agent-run/index.tsx" } },
    fallback: { scope: "overview", file: "components/templates/agent-agent-run/index.tsx" },
  },
};

const landingSource = { scope: "overview", file: "components/templates/landing-page-imc/index.tsx" };

export const landingPageIMCTemplate: Template = {
  slug: "landing-page-imc",
  category: "Landing Page",
  href: "/templates/landing-page-imc",
  previewHref: "/templates/landing-page-imc/preview",
  english: "Landing Page/VisualShowcase",
  title: "影像展示官网",
  description: "以大幅影像为核心，呈现自然景观、机构项目与相关资讯，适用于影像内容丰富的机构官网。",
  componentName: "KalosLandingPageIMC",
  modes: ["data"],
  sources: { defaultPage: "overview", pages: { overview: landingSource }, fallback: landingSource },
};

const actionSource = { scope: "overview", file: "components/templates/landing-page-action5-pro/index.tsx" };

export const landingPageAction5ProTemplate: Template = {
  slug: "landing-page-action5-pro",
  category: "Landing Page",
  href: "/templates/landing-page-action5-pro",
  previewHref: "/templates/landing-page-action5-pro/preview",
  english: "Landing Page/ProductIntro",
  title: "产品介绍",
  description: "围绕单一产品呈现核心卖点、功能细节、技术参数与相关配件。",
  componentName: "KalosLandingPageAction5Pro",
  fixedTheme: "dark",
  modes: ["data"],
  sources: { defaultPage: "overview", pages: { overview: actionSource }, fallback: actionSource },
};

const svhitSource = { scope: "overview", file: "components/templates/landing-page-svhit/index.tsx" };

export const landingPageSvhitTemplate: Template = {
  slug: "landing-page-svhit",
  category: "Landing Page",
  href: "/templates/landing-page-svhit",
  previewHref: "/templates/landing-page-svhit/preview",
  english: "Landing Page/Manufacturing",
  title: "工业制造业官网",
  description: "面向工业与制造企业，展示产品矩阵、技术能力、行业解决方案和企业动态。",
  componentName: "KalosLandingPageSvhit",
  fixedTheme: "light",
  modes: ["data"],
  sources: { defaultPage: "overview", pages: { overview: svhitSource }, fallback: svhitSource },
};

function sidebarTemplate(slug: string, name: string, title: string, description: string): Template {
  const source = { scope: "overview", file: `components/templates/${slug}/index.tsx` };
  return {
    slug,
    category: "Sidebar",
    english: `Sidebar/${name}`,
    title,
    description,
    href: `/templates/${slug}`,
    previewHref: `/templates/${slug}/preview`,
    componentName: `KalosSidebar${name}`,
    modes: ["data"],
    sources: { defaultPage: "overview", pages: { overview: source }, fallback: source },
  };
}

export const sidebarTemplates = [
  sidebarTemplate(
    "sidebar-automation",
    "Automation",
    "工作流平台",
    "查看置顶工作流的应用连接、最近运行结果与任务用量。",
  ),
  sidebarTemplate(
    "sidebar-platform",
    "Platform",
    "AI 办公工作台",
    "标准 AI 办公工作台侧边栏，可切换 Work 和 Code 模式，按项目浏览对话，访问资料空间、代码审查和插件。",
  ),
  sidebarTemplate("sidebar-research", "Research", "研究工作台", "展开课题目录，浏览研究记录，切换深度研究模式。"),
  sidebarTemplate("sidebar-support", "Support", "客户支持", "按会话状态、渠道和成员浏览工单，跟踪首次响应时间。"),
  sidebarTemplate("sidebar-agent-ops", "AgentOps", "智能体平台", "启停置顶智能体，查看近 24 小时运行量与重试记录。"),
] as const;

export const templates = [
  dashboardAnalyticsTemplate,
  dashboardUsageTemplate,
  dashboardMixATemplate,
  dashboardMixBTemplate,
  dashboardCardTemplate,
  dashboardTableTemplate,
  dashboardMailInboxTemplate,
  dashboardTaskBoardTemplate,
  dashboardDatabaseTemplate,
  aiChatStartTemplate,
  agentAssistantOverviewTemplate,
  agentPromptExplorerTemplate,
  aiChatDoubleSidebarTemplate,
  agentThreadTemplate,
  agentWorkflowBuilderTemplate,
  agentAiWorkflowBuilderTemplate,
  agentAgentRunTemplate,
  landingPageIMCTemplate,
  landingPageAction5ProTemplate,
  landingPageSvhitTemplate,
  ...sidebarTemplates,
] as const;

// 模版首页每个类型只展示一个代表模版
export const featuredTemplates = [
  dashboardUsageTemplate,
  agentAssistantOverviewTemplate,
  landingPageSvhitTemplate,
  sidebarTemplates[4],
] as const;
