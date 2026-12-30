<p align="center">
  <a href="https://kalosui.vercel.app"><img src="./public/readme/hero.png" alt="面向 AI 智能体的 UI，提供运行、工具调用、审批和对话组件" width="100%"></a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="MIT 许可" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square"></a>
  <a href="https://kalosui.vercel.app/docs/registry"><img alt="shadcn 注册表" src="https://img.shields.io/badge/shadcn-registry-111111?style=flat-square"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111111?style=flat-square">
  <img alt="96 个免费条目" src="https://img.shields.io/badge/free%20items-96-2f6bff?style=flat-square">
  <a href="https://github.com/BuGuangshuo/kalos-ui/stargazers"><img alt="GitHub Stars" src="https://img.shields.io/github/stars/BuGuangshuo/kalos-ui?style=flat-square&color=111111"></a>
</p>

<p align="center">
  <a href="https://kalosui.vercel.app"><b>网站</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/components"><b>浏览组件</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/templates"><b>模版</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/visuals"><b>视觉</b></a>
  &nbsp;·&nbsp;
  <a href="https://kalosui.vercel.app/docs/getting-started"><b>文档</b></a>
  &nbsp;·&nbsp;
  <a href="#安装"><b>安装</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/BuGuangshuo/kalos-ui/blob/main/README.md"><b>English</b></a>
</p>

**面向 AI 智能体的 UI。** Kalos UI 是一套以源码分发为主的 React 组件库，覆盖智能体运行、工具调用、审批和对话，也提供产品界面所需的基础组件、完整页面模版与视觉模块。通过 CLI 或 shadcn 注册表按需安装，随后可直接修改源码。支持 Next.js、Vite 和 React Router，使用 TypeScript、Tailwind CSS v4 与 Base UI。

## 预览

以下静态预览来自 [Kalos UI 组件目录](https://kalosui.vercel.app/components)。打开条目可查看交互、源码与 API。

<table>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/pricing-plans"><img src="./public/readme/pricing-plans.webp" alt="定价方案 Block，展示计费选项、套餐卡片、用量限制和功能权益" width="100%"></a><br>
<a href="https://kalosui.vercel.app/components/pricing-plans"><b>Pricing Plans · 定价方案</b></a><br><sub>套餐、计费周期与功能限制</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/task-board"><img src="./public/readme/task-board.webp" alt="任务看板 Block，按状态展示任务列" width="100%"></a><br>
<a href="https://kalosui.vercel.app/components/task-board"><b>Task Board · 任务看板</b></a><br><sub>搜索、筛选并移动任务</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/kalos-permission-request"><img src="./public/readme/permission-request.webp" alt="权限请求卡片，展示待执行操作、文件变更和授权选项" width="100%"></a><br>
<a href="https://kalosui.vercel.app/components/kalos-permission-request"><b>Permission Request · 权限请求</b></a><br><sub>执行前查看操作并选择授权范围</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/components/agent-overview"><img src="./public/readme/agent-overview.webp" alt="智能体概览图表，展示工具调用、时间、词元、延迟和调度" width="100%"></a><br>
<a href="https://kalosui.vercel.app/components/agent-overview"><b>Agent Overview · 智能体概览</b></a><br><sub>监控智能体运行和用量</sub>
</td>
</tr>
</table>

### 页面模版

打开模版详情页可切换主题并查看源码。

<table>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-analytics"><img src="./public/templates/dashboard-analytics-light.webp" alt="分析概览模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-analytics"><b>Dashboard/Analytics · 分析概览</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-usage"><img src="./public/templates/dashboard-usage-light.webp" alt="模型用量模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-usage"><b>Dashboard/Usage · 模型用量</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-mix-a"><img src="./public/templates/dashboard-mix-a-light.webp" alt="混合仪表盘-A模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-mix-a"><b>Dashboard/Mix-A · 混合仪表盘-A</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-mix-b"><img src="./public/templates/dashboard-mix-b-light.webp" alt="混合仪表盘-B模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-mix-b"><b>Dashboard/Mix-B · 混合仪表盘-B</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-card"><img src="./public/templates/dashboard-card-light.webp" alt="卡片列表模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-card"><b>Dashboard/Card · 卡片列表</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/dashboard-table"><img src="./public/templates/dashboard-table-light.webp" alt="表格管理模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/dashboard-table"><b>Dashboard/Table · 表格管理</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/aichat-start"><img src="./public/templates/aichat-start-light.webp" alt="助手首页模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/aichat-start"><b>AIChat/Start · 助手首页</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/aichat-double-sidebar"><img src="./public/templates/aichat-double-sidebar-light.webp" alt="双侧边栏AI对话模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/aichat-double-sidebar"><b>AIChat/DoubleSidebar · 双侧边栏AI对话</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-thread"><img src="./public/templates/agent-thread-light.webp" alt="智能体会话模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-thread"><b>Agent/Thread · 智能体会话</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-workflow-builder"><img src="./public/templates/agent-workflow-builder-light.webp" alt="工作流编辑器模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-workflow-builder"><b>Agent/WorkflowBuilder · 工作流编辑器</b></a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-ai-workflow-builder"><img src="./public/templates/agent-ai-workflow-builder-light.webp" alt="对话式工作流模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-ai-workflow-builder"><b>Agent/AI-WorkflowBuilder · 对话式工作流</b></a>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/templates/agent-agent-run"><img src="./public/templates/agent-agent-run-light.webp" alt="智能体协作模版浅色预览" width="100%"></a><br>
<a href="https://kalosui.vercel.app/templates/agent-agent-run"><b>Agent/Agent-Run · 智能体协作</b></a>
</td>
</tr>
</table>

### 视觉预览

点击动图可试用组件并查看源码。

<table>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/agent-mode"><img src="./public/readme/agent-mode.gif" alt="智能体模式" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/agent-mode"><b>Agent Mode · 智能体模式</b></a><br><sub>光标点亮 Agent 按钮，输入提示切换为任务指令。</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/voice-capture"><img src="./public/readme/voice-capture.gif" alt="语音采集" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/voice-capture"><b>Voice Capture · 语音采集</b></a><br><sub>模拟听写时的声波起伏与录音计时。</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/inspect-agent-card"><img src="./public/readme/inspect-agent-card.gif" alt="智能体卡片标注" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/inspect-agent-card"><b>Inspect Agent Card · 智能体卡片标注</b></a><br><sub>逐行标注智能体信息、任务和费用的间距与对齐线。</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/inspect-composer"><img src="./public/readme/inspect-composer.gif" alt="输入框标注" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/inspect-composer"><b>Inspect Composer · 输入框标注</b></a><br><sub>选框从消息移到工具栏，再定位到已连接的应用。</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/logo-cluster"><img src="./public/readme/logo-cluster.gif" alt="品牌图标簇" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/logo-cluster"><b>Logo Cluster · 品牌图标簇</b></a><br><sub>品牌图标环绕中心旋转，悬停时单独放大。</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/enrichment-orbit"><img src="./public/readme/enrichment-orbit.gif" alt="数据环轨" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/enrichment-orbit"><b>Enrichment Orbit · 数据环轨</b></a><br><sub>三个数据节点环绕标志公转，两道流光反向移动。</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/layer-stack"><img src="./public/readme/layer-stack.gif" alt="图层堆叠" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/layer-stack"><b>Layer Stack · 图层堆叠</b></a><br><sub>选择列表项，突出显示对应的图层。</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/voice-orb"><img src="./public/readme/voice-orb.gif" alt="语音球" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/voice-orb"><b>Voice Orb · 语音球</b></a><br><sub>切换聆听、思考和说话状态，观察粒子球的形态变化。</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/blur-crossfade"><img src="./public/readme/blur-crossfade.gif" alt="模糊交替" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/blur-crossfade"><b>Blur Crossfade · 模糊交替</b></a><br><sub>消息模糊淡入淡出，面板随内容调整尺寸。</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/text-reveal"><img src="./public/readme/text-reveal.gif" alt="文字渐显" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/text-reveal"><b>Text Reveal · 文字渐显</b></a><br><sub>文字进入视口后逐词或逐字上移，渐渐变清晰。</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/iris-gradient"><img src="./public/readme/iris-gradient.gif" alt="鸢尾渐变" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/iris-gradient"><b>Iris Gradient · 鸢尾渐变</b></a><br><sub>粉紫色光带循环流动，顶部渐隐，便于叠放文字。</sub>
</td>
<td width="50%" valign="top">
<a href="https://kalosui.vercel.app/visuals/tilt-card"><img src="./public/readme/tilt-card.gif" alt="倾斜卡片" width="100%"></a><br>
<a href="https://kalosui.vercel.app/visuals/tilt-card"><b>Tilt Card · 倾斜卡片</b></a><br><sub>卡片随指针倾斜，反光跟随移动，移出后回弹。</sub>
</td>
</tr>
<tr>
<td colspan="2" align="center">
<a href="https://kalosui.vercel.app/visuals/template-reveal"><img src="./public/readme/template-reveal.gif" alt="模版展演" width="74%"></a><br>
<a href="https://kalosui.vercel.app/visuals/template-reveal"><b>Template Reveal · 模版展演</b></a><br><sub>从品牌标志拉远到完整页面，依次展示模型用量、概览、工作流、运行详情和看板。</sub>
</td>
</tr>
</table>

## 目录

- [Kalos UI 的特点](#kalos-ui-的特点)
- [按工作流选择界面](#按工作流选择界面)
- [安装](#安装)
- [使用组件](#使用组件)
- [在 AI 工具中使用](#在-ai-工具中使用)
- [组件](#组件)
- [Agent UI](#agent-ui)
- [Blocks](#blocks)
- [模版](#模版)
- [视觉](#视觉)
- [参与贡献](#参与贡献)
- [许可](#许可)

## Kalos UI 的特点

- **面向智能体产品。** 对话、思考过程、上下文、决策和权限请求与常用产品界面一起提供。
- **源码由你掌控。** 将 React 与 CSS 源码安装到项目中，可按产品数据和交互直接修改。
- **统一注册表支持多框架。** Next.js、Vite 与 React Router 使用同一套 Base UI 组件。
- **完整交互状态。** 按组件需要提供键盘操作、焦点管理、校验、加载与禁用状态。
- **一致的设计系统。** 共享语义变量支持浅色、深色主题、紧凑控件与响应式布局。
- **从控件到完整页面。** 组件、Block、模版与视觉模块均可单独安装。

## 按工作流选择界面

Kalos UI 提供界面层。运行数据、模型和工具连接、授权与数据持久化由你的应用负责。

- **Agent UI** 展示流式回复、思考步骤、上下文用量、决策与权限请求，可浏览 [Agent UI 目录](https://kalosui.vercel.app/components/type/agent)。
- **AI 对话** 可组合 [AI Answer](https://kalosui.vercel.app/components/kalos-ai-answer)、[Thinking State](https://kalosui.vercel.app/components/kalos-thinking-state)、[Response Stream](https://kalosui.vercel.app/components/kalos-response-stream) 和 [Context Window](https://kalosui.vercel.app/components/kalos-context-window)。
- **产品界面** 可从[组件目录](https://kalosui.vercel.app/components)组合表单、表格、菜单和状态反馈。
- **完整页面** 可从[仪表盘或 AI 对话模版](https://kalosui.vercel.app/templates)开始，再修改源码。

## 安装

### 环境要求

- **React 19** 与 TypeScript
- **Next.js、Vite 或 React Router**
- **Tailwind CSS v4**；使用 shadcn 注册表时需配置 `@/*` 路径别名
- 运行 CLI 需要 **Node.js 20.18.1 或更高版本**

### 新建项目

在准备存放项目的目录运行，根据提示选择 Next.js、Vite 或 React Router 和包管理器：

```bash
npx kalosui@latest init
```

### 添加到已有项目

在项目根目录按下表中的安装名添加组件、Block、模版或视觉模块。

```bash
npx kalosui@latest add button card
npx kalosui@latest add pricing-plans
npx kalosui@latest add permission-request
npx kalosui@latest add dashboard-analytics
npx kalosui@latest add text-reveal
```

CLI 会识别框架与包管理器，并保留现有主题、源码目录和别名。安装的条目统一使用 Base UI。接入步骤见[快速开始](https://kalosui.vercel.app/docs/getting-started)。

### 使用 shadcn 注册表

将 Kalos UI 命名空间添加到 `components.json`：

```json
{
  "registries": {
    "@kalos-ui": "https://kalosui.vercel.app/r/{name}.json"
  }
}
```

按名称安装：

```bash
npx shadcn@latest add @kalos-ui/kalos-button
npx shadcn@latest add @kalos-ui/kalos-permission-request
```

也可以使用整库注册表地址：

```bash
npx shadcn@latest add https://kalosui.vercel.app/r/kalos-all.json
```

## 使用组件

安装组件并导入源码，在 React 界面中组合使用：

```tsx
"use client";

import { KalosButton } from "@/components/ui/kalos-button";

export function SaveButton() {
  return <KalosButton onClick={() => console.log("已保存")}>保存更改</KalosButton>;
}
```

每个组件详情页都提供交互预览、安装命令、源码和 API。在 Next.js App Router 中，将 `onClick` 等事件处理函数放在客户端组件中。

## 在 AI 工具中使用

### Agent Skills

安装 [Kalos UI Skill](https://kalosui.vercel.app/docs/skills)，让编程助手识别项目框架、查找合适的注册表条目并遵循组件 API：

```bash
npx skills add BuGuangshuo/kalos-ui --skill kalos-ui
```

### MCP

Kalos UI 可配合 [shadcn MCP 服务](https://kalosui.vercel.app/docs/mcp)使用。在 Claude Code、Cursor 或 Codex 中配置后，AI 助手可以检索注册表、读取组件信息并生成安装命令。MCP 与 CLI 使用同一套 Base UI 注册表。

## 组件

组件目录涵盖表单、导航、内容、操作与反馈。点击条目可查看预览、源码和 API。

| 名称 | 说明 | 安装 |
| --- | --- | --- |
| [Accordion / 折叠面板](https://kalosui.vercel.app/components/kalos-accordion) | 按需展开详细内容，在有限空间中保持信息层次。 | `npx kalosui@latest add accordion` |
| [Alert Dialog / 确认对话框](https://kalosui.vercel.app/components/kalos-alert-dialog) | 在执行重要操作前请求确认，打开时聚焦取消，点击遮罩不会关闭。 | `npx kalosui@latest add alert-dialog` |
| [Avatar / 头像](https://kalosui.vercel.app/components/kalos-avatar-stack) | 照片与柔和配色的姓名头像，支持状态、圆角方形、像素动画和头像组。 | `npx kalosui@latest add avatar-stack` |
| [Badge / 徽标](https://kalosui.vercel.app/components/kalos-badge) | 用轻量色彩标记状态与类别，支持圆点、图标和计数。 | `npx kalosui@latest add badge` |
| [Breadcrumb / 面包屑](https://kalosui.vercel.app/components/kalos-breadcrumb) | 显示从工作区到当前页面的层级路径。路径过长或容器变窄时，中间层级会折入省略菜单。 | `npx kalosui@latest add breadcrumb` |
| [Button / 按钮](https://kalosui.vercel.app/components/kalos-button) | 用于触发操作，提供主要、次要、轮廓、危险和加载状态。 | `npx kalosui@latest add button` |
| [Card / 卡片](https://kalosui.vercel.app/components/kalos-card) | 组合标题、图标、内容与底部操作，支持整卡点击和选中状态。 | `npx kalosui@latest add card` |
| [Checkbox / 复选框](https://kalosui.vercel.app/components/kalos-checkbox) | 选择一个或多个选项，支持选中与不确定状态。 | `npx kalosui@latest add checkbox` |
| [Color Picker / 颜色选择器](https://kalosui.vercel.app/components/kalos-color-picker) | 拖动色盘与滑轨或输入 HEX、RGB 值来选色，支持可选透明度、预设色板和内嵌面板。 | `npx kalosui@latest add color-picker` |
| [Combobox / 搜索选择器](https://kalosui.vercel.app/components/kalos-combobox) | 在分组选项中搜索并多选，支持头像、可移除标签和创建新选项。 | `npx kalosui@latest add combobox` |
| [Command Menu / 命令菜单](https://kalosui.vercel.app/components/kalos-command-menu) | 在同一个搜索框里查找并执行分组命令。操作可显示图标、来源和数字快捷键，选中背景随键盘或指针连续滑动。 | `npx kalosui@latest add command-menu` |
| [Date Picker / 日期选择器](https://kalosui.vercel.app/components/kalos-date-picker) | 在日历中选择一天，支持日期限制、禁选日、键盘导航与本地日期表单提交。 | `npx kalosui@latest add date-picker` |
| [Dialog / 对话框](https://kalosui.vercel.app/components/kalos-dialog) | 让用户专注于当前任务，包含焦点管理与关闭行为。 | `npx kalosui@latest add dialog` |
| [Drawer / 抽屉](https://kalosui.vercel.app/components/kalos-drawer) | 从屏幕四边滑入的表单面板，支持拖拽关闭、初始化骨架屏和确认加载状态。 | `npx kalosui@latest add drawer` |
| [Dropdown Menu / 下拉菜单](https://kalosui.vercel.app/components/kalos-dropdown-menu) | 通过按钮展开操作与选项，支持图标、快捷键提示、单选、复选和子菜单。 | `npx kalosui@latest add dropdown-menu` |
| [Dropzone / 文件上传](https://kalosui.vercel.app/components/kalos-dropzone) | 拖放或浏览以添加多个文件，查看上传进度、预计剩余时间，并重试失败的文件。 | `npx kalosui@latest add dropzone` |
| [Empty State / 空状态](https://kalosui.vercel.app/components/kalos-empty-state) | 列表为空或筛选没有匹配结果时，显示标题、可选说明和下一步操作。可放在独立边框内或直接嵌入现有面板。 | `npx kalosui@latest add empty-state` |
| [File Diff / 文件差异](https://kalosui.vercel.app/components/kalos-file-diff) | 按行查看流式代码变更、语法高亮与增删统计。 | `npx kalosui@latest add file-diff` |
| [File Tree / 文件树](https://kalosui.vercel.app/components/kalos-file-tree) | 以缩进和引导线呈现文件夹层级，选中背景随悬停与键盘焦点连续滑动，展开、收起时带有过渡动画。可编辑模式支持新建、双击重命名、删除和拖拽移动，文件图标按后缀自动匹配。 | `npx kalosui@latest add file-tree` |
| [Form / 表单](https://kalosui.vercel.app/components/kalos-form) | 组合文本、密码、选择器、复选框和开关，提供字段校验、保存与取消。 | `npx kalosui@latest add form` |
| [Hover Card / 悬停卡片](https://kalosui.vercel.app/components/kalos-hover-card) | 悬停或键盘聚焦时预览联系人、文件等内容，支持延迟显示、方向对齐与边缘避让。 | `npx kalosui@latest add hover-card` |
| [Notification / 通知](https://kalosui.vercel.app/components/kalos-notification) | 逐张关闭的层叠通知，支持装饰图案、自定义图标、操作按钮与四角弹出。 | `npx kalosui@latest add notification` |
| [Number Input / 数字输入](https://kalosui.vercel.app/components/kalos-number-input) | 输入和调整数值，支持步进、范围限制、单位与本地化格式。 | `npx kalosui@latest add number-input` |
| [OTP Input / 验证码输入](https://kalosui.vercel.app/components/kalos-otp-input) | 分格输入一次性验证码，支持整段粘贴、短信自动填充、验证动效与重发倒计时。 | `npx kalosui@latest add otp-input` |
| [Pagination / 分页器](https://kalosui.vercel.app/components/kalos-pagination) | 分页浏览列表与表格，支持总条数、页码省略、每页条数和简洁模式。 | `npx kalosui@latest add pagination` |
| [Popover / 浮层](https://kalosui.vercel.app/components/kalos-popover) | 在触发按钮附近展示说明与表单，支持对齐、键盘操作与焦点返回。 | `npx kalosui@latest add popover` |
| [Progress / 进度条](https://kalosui.vercel.app/components/kalos-progress) | 清晰地展示任务进展，支持数值、标题与辅助说明。 | `npx kalosui@latest add progress` |
| [Range Picker / 日期范围选择器](https://kalosui.vercel.app/components/kalos-date-range-picker) | 使用快捷区间或双月日历选择日期范围，支持悬停选区预览，点击应用后生效。 | `npx kalosui@latest add date-range-picker` |
| [Segmented / 分段控制器](https://kalosui.vercel.app/components/kalos-segmented-control) | 在一组选项间即时切换，支持独立按钮、轨道与下划线，以及图标、数量和徽标。 | `npx kalosui@latest add segmented-control` |
| [Select / 选择器](https://kalosui.vercel.app/components/kalos-select) | 从列表中选择一项。选项可带图标和说明，支持禁用、键盘导航与按字匹配。 | `npx kalosui@latest add select` |
| [Skeleton / 骨架屏](https://kalosui.vercel.app/components/kalos-skeleton) | 在内容加载时保留文字、图标与列表的布局，支持同步扫光和延迟淡入。 | `npx kalosui@latest add skeleton` |
| [Spinner / 加载指示器](https://kalosui.vercel.app/components/kalos-spinner) | 用持续旋转的细圆弧表示正在进行的操作，支持尺寸、跟随文字颜色与加载状态播报。 | `npx kalosui@latest add spinner` |
| [Stepper Form / 分步表单](https://kalosui.vercel.app/components/kalos-stepper-form) | 逐步填写、校验和复核表单。支持进度动效、返回编辑、异步提交与自定义成功页。 | `npx kalosui@latest add stepper-form` |
| [Switch / 开关](https://kalosui.vercel.app/components/kalos-switch) | 在两个互斥状态间切换，适用于立即生效的设置。 | `npx kalosui@latest add switch` |
| [Table / 表格](https://kalosui.vercel.app/components/kalos-table) | 以行列结构展示数据，支持编辑、排序与筛选。 | `npx kalosui@latest add table` |
| [Text Area / 多行文本输入](https://kalosui.vercel.app/components/kalos-text-area) | 输入多行文本，支持自动增高、字数统计与右下角拖动调整高度。 | `npx kalosui@latest add text-area` |
| [Text Input / 文本输入](https://kalosui.vercel.app/components/kalos-input) | 将标签、输入、说明和校验提示组合在一起。 | `npx kalosui@latest add input` |
| [Time Picker / 时间选择器](https://kalosui.vercel.app/components/kalos-time-picker) | 输入或从列表选择时间，支持 12 / 24 小时制、步进、时间限制和连续滑动的选中背景。 | `npx kalosui@latest add time-picker` |
| [Toast / 轻提示](https://kalosui.vercel.app/components/kalos-toast) | 顶部居中的胶囊提示，支持状态图标、操作按钮、异步更新与堆叠，默认 3 秒关闭。 | `npx kalosui@latest add toast` |
| [Tooltip / 文字提示](https://kalosui.vercel.app/components/kalos-tooltip) | 悬停或键盘聚焦时显示简短提示，支持快捷键、相邻提示免等待与边缘避让。 | `npx kalosui@latest add tooltip` |

## Agent UI

用于智能体回复、思考、协作、上下文、决策与权限边界的 React 界面，可连接到你的运行时与工具集成。

| 名称 | 说明 | 安装 |
| --- | --- | --- |
| [Agent Overview / 智能体概览](https://kalosui.vercel.app/components/agent-overview) | 用六张图表卡片汇总单个智能体的工具调用、时间分配、每次运行的 Token 用量、响应耗时、当前任务进度和下次运行时段。悬停或用方向键查看各数据点，可拖动运行窗口调整时段。 | `npx kalosui@latest add agent-overview` |
| [Agent Board / 智能体看板](https://kalosui.vercel.app/components/kalos-agent-board) | 追踪智能体的工作与产出，处理待确认事项。 | `npx kalosui@latest add agent-board` |
| [Agent Crew / 智能体团队](https://kalosui.vercel.app/components/kalos-agent-crew) | 查看团队分工和任务交接，向成员发送指令与处理审批。 | `npx kalosui@latest add agent-crew` |
| [Agent Cursor / 智能体光标](https://kalosui.vercel.app/components/kalos-agent-cursor) | 在文档和表格中跟随智能体，审阅修改建议并回复批注。 | `npx kalosui@latest add agent-cursor` |
| [Agent Plan / 执行计划](https://kalosui.vercel.app/components/kalos-agent-plan) | 编辑步骤、拖动排序，跟踪执行进度并从失败步骤重试。 | `npx kalosui@latest add agent-plan` |
| [Agent Steering / 运行干预](https://kalosui.vercel.app/components/kalos-agent-steering) | 在下一步采纳指令或立即中断当前步骤。 | `npx kalosui@latest add agent-steering` |
| [AI Answer / AI 回答](https://kalosui.vercel.app/components/kalos-ai-answer) | 逐步呈现 AI 回答，支持来源卡片、行内引用预览、停止与重新生成、复制、反馈和追问。 | `npx kalosui@latest add ai-answer` |
| [Collaboration Stream / 协作消息流](https://kalosui.vercel.app/components/kalos-collaboration-stream) | 呈现智能体之间的消息、交接和待答问题，支持聚焦参与者的消息、预览附件与明细，以及引用回复和 @ 点名。 | `npx kalosui@latest add collaboration-stream` |
| [Context Compaction / 上下文压缩](https://kalosui.vercel.app/components/kalos-context-compaction) | 跟踪 token 用量，查看压缩摘要和原始记录。 | `npx kalosui@latest add context-compaction` |
| [Context Map / 上下文矩阵](https://kalosui.vercel.app/components/kalos-context-map) | 查看各项 Token 占比，对比上下文压缩前后的变化。 | `npx kalosui@latest add context-map` |
| [Context Window / 上下文窗口](https://kalosui.vercel.app/components/kalos-context-window) | 用方格展示模型的 token 占用与剩余容量，支持高亮分组、移除附加文件和压缩会话历史。 | `npx kalosui@latest add context-window` |
| [Cost Waterfall / 费用瀑布图](https://kalosui.vercel.app/components/kalos-cost-waterfall) | 查看模型、工具和子智能体的累计费用与 Token 用量。 | `npx kalosui@latest add cost-waterfall` |
| [Decision Card / 决策卡片](https://kalosui.vercel.app/components/kalos-decision-card) | 在会话中呈现待确认的决策，支持编号选项、缩略图、审批、分页和稍后处理。 | `npx kalosui@latest add decision-card` |
| [Inline Diff / 行内差异](https://kalosui.vercel.app/components/kalos-inline-diff) | 逐项或批量审阅文本改写建议，支持撤销。 | `npx kalosui@latest add inline-diff` |
| [Memory Graph / 记忆图谱](https://kalosui.vercel.app/components/kalos-memory-graph) | 追踪记忆来源与工具调用，管理记忆和访问权限。 | `npx kalosui@latest add memory-graph` |
| [Model Picker Crew / 模型选择器](https://kalosui.vercel.app/components/kalos-model-picker-crew) | 比较模型的速度、质量、成本和延迟，设置思考强度与联网搜索。 | `npx kalosui@latest add model-picker-crew` |
| [Permission Request / 权限请求](https://kalosui.vercel.app/components/kalos-permission-request) | 让智能体在执行具体操作前说明原因和影响，由用户决定仅允许一次、限时允许、始终允许或拒绝。限时授权显示剩余时间，并可撤销。 | `npx kalosui@latest add permission-request` |
| [Rate Limit Planner / 限流规划器](https://kalosui.vercel.app/components/kalos-rate-limit-planner) | 拖动任务查看每分钟 token 用量，标记超限时段并自动错峰。 | `npx kalosui@latest add rate-limit-planner` |
| [Reasoning Summary / 推理摘要](https://kalosui.vercel.app/components/kalos-reasoning-summary) | 查看推理步骤耗时、模型用量、费用和检索来源。 | `npx kalosui@latest add reasoning-summary` |
| [Response Stream / 流式回复](https://kalosui.vercel.app/components/kalos-response-stream) | 逐步显示智能体回复，支持停止后续写、失败后重试、引导与排队消息，以及完成后的复制和生成统计。 | `npx kalosui@latest add response-stream` |
| [Thinking State / 思考状态](https://kalosui.vercel.app/components/kalos-thinking-state) | 显示 AI 的实时思考用时，在可折叠时间轴中依次呈现搜索来源和处理步骤。 | `npx kalosui@latest add thinking-state` |
| [Workflow Run Timeline / 工作流运行时间线](https://kalosui.vercel.app/components/kalos-workflow-run-timeline) | 在同一时间轴上查看运行阶段、待审批事项、失败重试与计划任务。 | `npx kalosui@latest add workflow-run-timeline` |

## Blocks

可在页面中组合图表、定价方案、任务看板等独立区块。

| 名称 | 说明 | 安装 |
| --- | --- | --- |
| [Before After Slider / 对比滑块](https://kalosui.vercel.app/components/before-after-slider) | 拖动分隔线对比两张图片的前后效果，也可以点击图片或使用键盘调整位置。 | `npx kalosui@latest add before-after-slider` |
| [Breakdown Chart / 分类统计图](https://kalosui.vercel.app/components/kalos-breakdown-chart) | 用堆叠柱状图比较各组的数量或总和。切换统计指标、分组和细分维度，悬停柱条查看明细，也可在下方表格中逐项核对。 | `npx kalosui@latest add breakdown-chart` |
| [Invoice & Credit Note / 发票与贷项通知单](https://kalosui.vercel.app/components/invoice-credit) | 在层叠的发票和贷项通知单之间切换。逐项选择抵扣内容、调整金额并核对税额，签发后可重新编辑。 | `npx kalosui@latest add invoice-credit` |
| [Logo Marquee / 品牌滚动条](https://kalosui.vercel.app/components/logo-marquee) | 品牌标志沿水平方向无缝循环。双行交错排列并反向移动，可拖动快转，悬停时标志渐显品牌色。 | `npx kalosui@latest add logo-marquee` |
| [Pricing Plans / 定价方案](https://kalosui.vercel.app/components/pricing-plans) | 并排比较套餐价格、用量上限和集成能力。切换计费周期后价格逐位滚动，各套餐的详细权益可单独收起。 | `npx kalosui@latest add pricing-plans` |
| [Shader Background / 着色器背景](https://kalosui.vercel.app/components/shader-background) | 提供 21 种 WebGL 背景，可分别调整颜色和动画参数。 | `npx kalosui@latest add shader-background` |
| [Task Board / 任务看板](https://kalosui.vercel.app/components/task-board) | 按状态组织任务，拖动卡片调整顺序或移动到其他列。可搜索标题与编号、按标签筛选，打开详情面板修改任务。 | `npx kalosui@latest add task-board` |
| [Testimonial Wall / 客户评价墙](https://kalosui.vercel.app/components/testimonial-wall) | 客户评价分列上下滚动，每列使用不同的起点和速度。悬停、聚焦或触屏按住可暂停一列，鼠标拖动可浏览其他评价。 | `npx kalosui@latest add testimonial-wall` |
| [Usage Meter / 用量统计](https://kalosui.vercel.app/components/kalos-usage-meter) | 按周期展示已用和剩余积分、分类占比、每日趋势与套餐限制，支持额度预警和购买入口。 | `npx kalosui@latest add usage-meter` |

## 模版

模版提供完整页面 React UI，每个模版均可单独安装并在安装后修改源码。

| 名称 | 说明 | 安装 |
| --- | --- | --- |
| [Dashboard/Analytics · 分析概览](https://kalosui.vercel.app/templates/dashboard-analytics) | 包含图表、指标卡和导航的数据分析仪表盘 | `npx kalosui@latest add dashboard-analytics` |
| [Dashboard/Usage · 模型用量](https://kalosui.vercel.app/templates/dashboard-usage) | 查看 Token 用量预测和智能体排名，跟踪工作流运行进度。 | `npx kalosui@latest add dashboard-usage` |
| [Dashboard/Mix-A · 混合仪表盘-A](https://kalosui.vercel.app/templates/dashboard-mix-a) | 按时间段对比模型的运行次数、Token 用量、费用和成功率，支持图表与表格联动 | `npx kalosui@latest add dashboard-mix-a` |
| [Dashboard/Mix-B · 混合仪表盘-B](https://kalosui.vercel.app/templates/dashboard-mix-b) | 对比提示词版本、审阅改动并逐条查看模拟评测结果 | `npx kalosui@latest add dashboard-mix-b` |
| [Dashboard/MailInbox · 邮件收件箱](https://kalosui.vercel.app/templates/dashboard-mail-inbox) | 按渠道或团队成员筛选邮件，分配负责人并撰写回复 | `npx kalosui@latest add dashboard-mail-inbox` |
| [Dashboard/TaskBoard · 任务看板](https://kalosui.vercel.app/templates/dashboard-task-board) | 拖动任务调整优先级、切换列表并跟踪子任务 | `npx kalosui@latest add dashboard-task-board` |
| [Dashboard/Database · 客户数据库](https://kalosui.vercel.app/templates/dashboard-database) | 筛选企业信号，比较匹配度并查看客户档案 | `npx kalosui@latest add dashboard-database` |
| [Dashboard/Card · 卡片列表](https://kalosui.vercel.app/templates/dashboard-card) | 筛选智能体、查看近期任务并控制运行状态 | `npx kalosui@latest add dashboard-card` |
| [Dashboard/Table · 表格管理](https://kalosui.vercel.app/templates/dashboard-table) | 分页排序、单元格编辑与批量复制粘贴 | `npx kalosui@latest add dashboard-table` |
| [AIChat/Start · 助手首页](https://kalosui.vercel.app/templates/aichat-start) | 展示建议提示并进入对话的助手首页 | `npx kalosui@latest add aichat-start` |
| [Agent/AssistantOverview · 助手概览](https://kalosui.vercel.app/templates/agent-assistant-overview) | 查看活跃度与用量，继续对话或打开生成的文件 | `npx kalosui@latest add agent-assistant-overview` |
| [Agent/PromptExplorer · 提示词探索](https://kalosui.vercel.app/templates/agent-prompt-explorer) | 探索热门提示词，批量分析搜索趋势和品牌提及率 | `npx kalosui@latest add agent-prompt-explorer` |
| [AIChat/DoubleSidebar · 双侧边栏AI对话](https://kalosui.vercel.app/templates/aichat-double-sidebar) | 带双侧边栏工作区的 AI 对话 | `npx kalosui@latest add aichat-double-sidebar` |
| [Agent/Thread · 智能体会话](https://kalosui.vercel.app/templates/agent-thread) | 带任务进度和决策操作的智能体会话 | `npx kalosui@latest add agent-thread` |
| [Agent/WorkflowBuilder · 工作流编辑器](https://kalosui.vercel.app/templates/agent-workflow-builder) | 在画布上连接节点、配置分支并试运行工作流 | `npx kalosui@latest add agent-workflow-builder` |
| [Agent/AI-WorkflowBuilder · 对话式工作流](https://kalosui.vercel.app/templates/agent-ai-workflow-builder) | 在对话中生成并测试工作流，查看节点数据并确认模拟写入 | `npx kalosui@latest add agent-ai-workflow-builder` |
| [Agent/Agent-Run · 智能体协作](https://kalosui.vercel.app/templates/agent-agent-run) | 在画布上跟踪智能体分工，在对话或卡片中处理重试与审批 | `npx kalosui@latest add agent-agent-run` |

## 视觉

[视觉目录](https://kalosui.vercel.app/visuals) 包含 9 个动态插图和 4 个动效。

### 动态插图

| 名称 | 说明 | 安装 |
| --- | --- | --- |
| [Agent Mode / 智能体模式](https://kalosui.vercel.app/visuals/agent-mode) | 光标点击 Agent 按钮，像素图标亮起，输入提示切换为任务指令。 | `npx kalosui@latest add agent-mode` |
| [Enrichment Orbit / 数据环轨](https://kalosui.vercel.app/visuals/enrichment-orbit) | 两道流光沿内外环反向旋转，三个数据节点环绕 Grok 图标运行，始终保持直立。 | `npx kalosui@latest add enrichment-orbit` |
| [Inspect Agent Card / 智能体卡片标注](https://kalosui.vercel.app/visuals/inspect-agent-card) | 依次标注智能体信息、任务和费用，展示行宽、内边距与对齐线。 | `npx kalosui@latest add inspect-agent-card` |
| [Inspect Composer / 输入框标注](https://kalosui.vercel.app/visuals/inspect-composer) | 选框从消息移到工具栏，再标注上方输入框的应用连接区。 | `npx kalosui@latest add inspect-composer` |
| [Layer Stack / 图层堆叠](https://kalosui.vercel.app/visuals/layer-stack) | 列表与等距图层同步切换。悬停或聚焦时暂停轮播，手动选择后保持选中。 | `npx kalosui@latest add layer-stack` |
| [Logo Cluster / 品牌图标簇](https://kalosui.vercel.app/visuals/logo-cluster) | 七个品牌图标从中心依次弹出，沿顺时针方向旋转并保持直立。悬停时放大单个图标。 | `npx kalosui@latest add logo-cluster` |
| [Template Reveal / 模版展演](https://kalosui.vercel.app/visuals/template-reveal) | 从品牌图标拉远至完整界面，切换模型用量、概览、工作流、运行详情和看板。 | `npx kalosui@latest add template-reveal` |
| [Voice Capture / 语音采集](https://kalosui.vercel.app/visuals/voice-capture) | 模拟听写时起伏的声波、录音计时与底部流光。仅作演示，不访问麦克风。 | `npx kalosui@latest add voice-capture` |
| [Voice Orb / 语音球](https://kalosui.vercel.app/visuals/voice-orb) | 粒子球随待机、聆听、思考和说话状态变形。点击球体切换到下一状态，演示使用模拟音量。 | `npx kalosui@latest add voice-orb` |

### 动效

| 名称 | 说明 | 安装 |
| --- | --- | --- |
| [Blur Crossfade / 模糊交替](https://kalosui.vercel.app/visuals/blur-crossfade) | 切换内容时，旧内容模糊淡出，新内容逐渐清晰，容器平滑调整到新尺寸。 | `npx kalosui@latest add blur-crossfade` |
| [Iris Gradient / 鸢尾渐变](https://kalosui.vercel.app/visuals/iris-gradient) | 紫色与粉色光带在背景中循环流动，顶部逐渐淡出，可叠放标题或其他内容。 | `npx kalosui@latest add iris-gradient` |
| [Text Reveal / 文字渐显](https://kalosui.vercel.app/visuals/text-reveal) | 文字进入视口时逐词或逐字上移，从模糊渐变为清晰。 | `npx kalosui@latest add text-reveal` |
| [Tilt Card / 倾斜卡片](https://kalosui.vercel.app/visuals/tilt-card) | 卡片随指针位置倾斜，柔光跟随移动，指针移出后卡片回弹复位。 | `npx kalosui@latest add tilt-card` |

## 参与贡献

欢迎提交问题和 Pull Request。在本地启动网站：

```bash
pnpm install --frozen-lockfile
pnpm dev
```

提交代码前运行对应的检查。注册表生成、设计变量与验证方式见 [AGENTS.md](./AGENTS.md)。

## 许可

Kalos UI 注册表组件使用 [MIT 许可](./LICENSE)。Base UI 和其他上游依赖保留各自许可。预览中的品牌标志与名称归其所有者所有，仅作为示例内容。

---

<div align="center">

如果 Kalos UI 帮你节省了时间，可以点亮 ⭐ 帮助更多人发现它。

作者：[BuGuangshuo](https://github.com/BuGuangshuo)

</div>
