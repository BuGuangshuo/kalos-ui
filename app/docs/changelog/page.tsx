import { KalosInspectAgentCard } from "@/registry/kalos/kalos-inspect-agent-card";
import { KalosInspectComposer } from "@/registry/kalos/kalos-inspect-composer";
import { KalosLayerStack } from "@/registry/kalos/kalos-layer-stack";
import { KalosTemplateReveal } from "@/registry/kalos/kalos-template-reveal";
import { KalosLogoCluster } from "@/registry/kalos/kalos-logo-cluster";
import { KalosEnrichmentOrbit } from "@/registry/kalos/kalos-enrichment-orbit";
import { AgentModePreview } from "@/components/agent-mode-preview";
import { VoiceOrbDemo } from "@/components/voice-orb-demo";
import { KalosVoiceCapture } from "@/registry/kalos/kalos-voice-capture";
import { BlurCrossfadeDemo } from "@/components/blur-crossfade-demo";
import { TiltCardDemo } from "@/components/tilt-card-demo";
import { TextRevealDemo } from "@/components/text-reveal-demo";
import { KalosIrisGradient } from "@/registry/kalos/kalos-iris-gradient";
import Link from "next/link";
import type { Metadata } from "next";
import { OnThisPage } from "@/components/docs-parts";
import { DocsPagination } from "@/components/page-pagination";
import { ChangelogPreview } from "@/components/changelog-preview";
import { CommandMenuDemo } from "@/components/demos/command-menu";
import { templates } from "@/lib/templates";
import { changelogReleases } from "@/lib/changelog-releases";

export const metadata: Metadata = { title: "更新日志" };

const links = [
  ...Object.entries(changelogReleases).map(([version, { releasedOn }]) => ({
    id: `v${version.replaceAll(".", "-")}`,
    title: `v${version}${releasedOn ? "" : " · 待发布"}`,
  })),
  { id: "v0-2-0-fixes", title: "v0.2.0 · 后续修复" },
  { id: "v0-2-0", title: "v0.2.0" },
  { id: "v0-1-2", title: "v0.1.2" },
  { id: "v0-1-1", title: "v0.1.1" },
  { id: "v0-1-0", title: "v0.1.0" },
  { id: "initial", title: "网站初版" },
];

const releaseDateFormat = new Intl.DateTimeFormat("zh-CN", { dateStyle: "long", timeZone: "UTC" });

function ReleaseMeta({ version }: { version: keyof typeof changelogReleases }) {
  const { releasedOn } = changelogReleases[version];
  return (
    <div className="changelog-meta">
      {releasedOn ? <time dateTime={releasedOn}>{releaseDateFormat.format(new Date(releasedOn))}</time> : null}
      <span>{releasedOn ? "正式发布" : "待发布"}</span>
    </div>
  );
}

function TemplateEntry({ slug }: { slug: string }) {
  const template = templates.find(item => item.slug === slug);
  if (!template) throw new Error(`Unknown changelog template: ${slug}`);
  return (
    <div className="changelog-block">
      <h3><Link href={template.href}>{template.english} {template.title}</Link></h3>
      {template.description && <p>{template.description}</p>}
      <ChangelogPreview slug={slug} caption={false} full />
    </div>
  );
}

export default function ChangelogPage() {
  return (
    <div className="docs-grid">
      <article className="changelog-content">
        <header className="docs-title changelog-title">
          <h1>更新日志</h1>
          <p>组件、安装器与文档的更新。</p>
        </header>

        <section id="v1-5-0" className="changelog-entry">
          <h2>v1.5.0 — 邮件收件箱、任务看板、客户数据库、助手概览与提示词探索模版</h2>
          <ReleaseMeta version="1.5.0" />
          <TemplateEntry slug="dashboard-mail-inbox" />
          <TemplateEntry slug="dashboard-database" />
          <TemplateEntry slug="dashboard-task-board" />
          <TemplateEntry slug="agent-assistant-overview" />
          <TemplateEntry slug="agent-prompt-explorer" />
        </section>

        <section id="v1-4-0" className="changelog-entry">
          <h2>v1.4.0 — 组件 Demo 源码与新模版</h2>
          <ReleaseMeta version="1.4.0" />
          <TemplateEntry slug="sidebar-automation" />
          <TemplateEntry slug="sidebar-platform" />
          <TemplateEntry slug="sidebar-research" />
          <TemplateEntry slug="sidebar-support" />
          <TemplateEntry slug="sidebar-agent-ops" />
          <TemplateEntry slug="landing-page-svhit" />
          <TemplateEntry slug="landing-page-action5-pro" />
          <TemplateEntry slug="landing-page-imc" />
          <div className="changelog-block">
            <h3>其他改动</h3>
            <p>Agent、Block 和基础组件现在随安装命令一起提供详情页 Demo。源码和手动安装使用文件树，默认打开 Demo 入口。原有组件用法和 API 保持不变。</p>
            <p>AI 工具和 MCP 提示词可直接接入当前 Demo。安装器按目标路径合并共享依赖，遇到已有文件时保留本地内容。</p>
          </div>
        </section>

        <section id="v1-3-0" className="changelog-entry">
          <h2>v1.3.0 — 新增视觉模块</h2>
          <ReleaseMeta version="1.3.0" />
          <div className="changelog-block">
            <h3><Link href="/visuals/agent-mode">Agent Mode 智能体模式</Link></h3>
            <p>自动演示光标点击和提示文字切换，也可固定在开启或关闭状态。</p>
            <AgentModePreview style={{ height: 400, borderRadius: 16 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/inspect-agent-card">Inspect Agent Card 智能体卡片标注</Link></h3>
            <p>依次标注智能体信息、任务和费用，展示行宽、内边距与对齐线。</p>
            <KalosInspectAgentCard style={{ height: 400, borderRadius: 16 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/inspect-composer">Inspect Composer 输入框标注</Link></h3>
            <p>选框从消息移到工具栏，再标注上方输入框的应用连接区。</p>
            <KalosInspectComposer style={{ height: 400, borderRadius: 16 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/voice-capture">Voice Capture 语音采集</Link></h3>
            <p>模拟听写声波和录音计时，可暂停动画或设置起始秒数。</p>
            <KalosVoiceCapture style={{ height: 400, borderRadius: 16 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/voice-orb">Voice Orb 语音球</Link></h3>
            <p>语音球在呼吸、聆听、旋转圆环与声波之间过渡，支持音量驱动和鼠标避让。</p>
            <VoiceOrbDemo height={400} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/logo-cluster">Logo Cluster 品牌图标簇</Link></h3>
            <p>品牌图标依次弹出，围绕中心标志旋转，悬停时放大。</p>
            <KalosLogoCluster className="cluster-preview" style={{ height: 400 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/enrichment-orbit">Enrichment Orbit 数据环轨</Link></h3>
            <p>三个数据节点围绕 Grok 图标公转，内外两圈流光反向移动。</p>
            <KalosEnrichmentOrbit className="orbit-preview" style={{ height: 400 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/layer-stack">Layer Stack 图层堆叠</Link></h3>
            <p>五层插图随列表轮播，点击或按上下方向键可固定高亮图层。</p>
            <KalosLayerStack className="layer-stack-preview" style={{ height: 400 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/templates/dashboard-usage">Dashboard/Usage 模型用量</Link></h3>
            <p>对照用量预测与智能体排名，通过时间线跟踪工作流运行进度。</p>
            <ChangelogPreview slug="dashboard-usage" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/template-reveal">Template Reveal 模版展演</Link></h3>
            <p>镜头从侧栏拉远，依次展现标题与卡片，可切换五个界面。</p>
            <KalosTemplateReveal />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/iris-gradient">Iris Gradient 鸢尾渐变</Link></h3>
            <p>循环流动的 WebGL 渐变背景，支持调整配色、周期和顶部淡出强度。</p>
            <KalosIrisGradient style={{ height: 400, borderRadius: 16 }} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/blur-crossfade">Blur Crossfade 模糊交替</Link></h3>
            <p>按钮状态和多行消息可在模糊淡入淡出时同步过渡宽高。</p>
            <BlurCrossfadeDemo height={400} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/text-reveal">Text Reveal 文字渐显</Link></h3>
            <p>标题或正文进入视口时逐词或逐字渐显，可设置播放间隔、延迟和重复播放。</p>
            <TextRevealDemo height={400} />
          </div>
          <div className="changelog-block">
            <h3><Link href="/visuals/tilt-card">Tilt Card 倾斜卡片</Link></h3>
            <p>McLaren 联名卡或自定义卡面随指针倾斜并反光，移出后回弹复位。</p>
            <TiltCardDemo height={400} />
          </div>
        </section>

        <section id="v1-2-0" className="changelog-entry">
          <h2>v1.2.0 — 新增 8 个 Agent 组件</h2>
          <ReleaseMeta version="1.2.0" />
          <div className="changelog-block">
            <h3>Inline Diff 行内差异</h3>
            <p>在原文中标出增删，支持逐项审阅、批量更正或忽略，以及撤销。</p>
            <ChangelogPreview slug="kalos-inline-diff" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Cost Waterfall 费用瀑布图</h3>
            <p>支持在费用与 Token 用量之间切换，可定位花费最高的步骤，展开查看调用详情。</p>
            <ChangelogPreview slug="kalos-cost-waterfall" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Model Picker Crew 模型选择器</h3>
            <p>在对话工具栏中比较模型速度、质量与费用，调整思考强度时可预览首个 token 的预计等待时间。</p>
            <ChangelogPreview slug="kalos-model-picker-crew" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Rate Limit Planner 限流规划器</h3>
            <p>可拖动任务调整开始时间，标出每分钟 token 用量超限的时段，并支持自动错峰。</p>
            <ChangelogPreview slug="kalos-rate-limit-planner" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Reasoning Summary 推理摘要</h3>
            <p>按步骤展示推理耗时，可查看各模型的用量、费用和检索来源。</p>
            <ChangelogPreview slug="kalos-reasoning-summary" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Workflow Run Timeline 工作流运行时间线</h3>
            <p>可对照多次运行的进度，悬停或聚焦轨道查看审批、重试和等待耗时。</p>
            <ChangelogPreview slug="kalos-workflow-run-timeline" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Context Map 上下文矩阵</h3>
            <p>按 Token 用量展示文件、工具和对话占比，可切换智能体，查看压缩前后保留、归入摘要和移除的内容。</p>
            <ChangelogPreview slug="kalos-context-map" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Memory Graph 记忆图谱</h3>
            <p>展示智能体记住了什么、信息来自哪里，以及正在使用哪些工具。点击卡片可管理记忆与访问权限。</p>
            <ChangelogPreview slug="kalos-memory-graph" caption={false} full />
          </div>
        </section>

        <section id="v1-1-0" className="changelog-entry">
          <h2>v1.1.0 — 新增 Agent Crew、Agent Board 等多个 Agent 组件与后台表格模版</h2>
          <ReleaseMeta version="1.1.0" />
          <div className="changelog-block">
            <h3>Agent Crew 智能体团队</h3>
            <p>沿树形连线查看任务交接，打开成员卡片查看用量、发送指令或处理审批。</p>
            <ChangelogPreview slug="kalos-agent-crew" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Agent Board 智能体看板</h3>
            <p>查看多个智能体的最新进展，沿连线追踪产出，处理待确认事项。</p>
            <ChangelogPreview slug="kalos-agent-board" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Agent Cursor 智能体光标</h3>
            <p>在文档或表格中跟随智能体的光标，逐条处理修改建议，回复或解决批注。</p>
            <ChangelogPreview slug="kalos-agent-cursor" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Agent Plan 执行计划</h3>
            <p>运行前增删、改名或拖动步骤，执行时查看进度和用时，失败后可从当前步骤重试。</p>
            <ChangelogPreview slug="kalos-agent-plan" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Agent Steering 运行干预</h3>
            <p>在运行途中补充指令，选择下一步采纳或立即中断，查看每条指令影响的步骤。</p>
            <ChangelogPreview slug="kalos-agent-steering" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Context Compaction 上下文压缩</h3>
            <p>查看每条消息、工具调用和文件占用的 token，手动压缩或等待达到阈值，展开摘要对比压缩前后的用量。</p>
            <ChangelogPreview slug="kalos-context-compaction" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3><Link href="/templates/dashboard-table">Dashboard/Table 表格管理</Link></h3>
            <p>标准后台系统表格页，支持分页与列排序；支持双击单元格内联编辑，拖选区域批量复制粘贴；新建与编辑可呼出表单 Dialog 完成操作。</p>
            <ChangelogPreview slug="dashboard-table" caption={false} full />
          </div>
        </section>

        <section id="v1-0-2" className="changelog-entry">
          <h2>v1.0.2 — 工作流、智能体协作与混合仪表盘模版</h2>
          <ReleaseMeta version="1.0.2" />
          <div className="changelog-block">
            <h3><Link href="/templates/agent-ai-workflow-builder">Agent/AI-WorkflowBuilder 对话式工作流</Link></h3>
            <p>在对话中描述任务，跟随画布查看工作流的生成、试跑和修正过程。选中节点可核对输入与输出，确认后可查看模拟写入的内容日历。</p>
            <ChangelogPreview slug="agent-ai-workflow-builder" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3><Link href="/templates/agent-agent-run">Agent/Agent-Run 智能体协作</Link></h3>
            <p>在点阵画布上跟踪四个智能体如何分工完成董事会报告。可在对话、智能体卡片或步骤详情中处理连接请求、重试导出，并选择模拟发送或保留草稿。</p>
            <ChangelogPreview slug="agent-agent-run" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3><Link href="/templates/dashboard-mix-a">Dashboard/Mix-A 混合仪表盘-A</Link></h3>
            <p>按时间段对比模型的运行次数、Token 用量、费用和成功率。点击图例可组合查看趋势，点击表格行可聚焦单个模型。</p>
            <ChangelogPreview slug="dashboard-mix-a" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3><Link href="/templates/dashboard-mix-b">Dashboard/Mix-B 混合仪表盘-B</Link></h3>
            <p>对比各版本的通过率，逐条更正或忽略提示词改动。测试用例支持按评分筛选和分页，运行模拟评测时会自动翻到当前用例所在页。</p>
            <ChangelogPreview slug="dashboard-mix-b" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>模版调整</h3>
            <p>模版改用“分类/名称”命名，如 Dashboard/Analytics、Agent/WorkflowBuilder；模版分类改为 Dashboard 与 Agent。路由、安装名、源码目录和组件名同步更改，旧页面与注册表地址自动跳转，已安装的源码不受影响，安装器需使用新名称。</p>
            <ul className="changelog-list">
              <li><code>dashboard-01</code> → <code>dashboard-analytics</code>，<code>KalosDashboardAnalytics</code></li>
              <li><code>dashboard-02</code> → <code>dashboard-mix-a</code>，<code>KalosDashboardMixA</code></li>
              <li><code>ai-chat-04</code>、<code>dashboard-03</code> → <code>dashboard-card</code>，<code>KalosDashboardCard</code></li>
              <li><code>ai-chat-01</code> → <code>aichat-start</code>，<code>KalosAiChatStart</code></li>
              <li><code>ai-chat-02</code> → <code>aichat-double-sidebar</code>，<code>KalosAiChatDoubleSidebar</code></li>
              <li><code>ai-chat-03</code> → <code>agent-thread</code>，<code>KalosAgentThread</code></li>
              <li><code>ai-chat-05</code> → <code>agent-workflow-builder</code>，<code>KalosAgentWorkflowBuilder</code></li>
              <li><code>ai-chat-06</code> → <code>agent-ai-workflow-builder</code>，<code>KalosAgentAiWorkflowBuilder</code></li>
              <li><code>ai-chat-07</code> → <code>agent-agent-run</code>，<code>KalosAgentAgentRun</code></li>
            </ul>
            <p>dashboard-01 更名为“分析概览”；原 AI-Chat-04 智能体管理移入 Dashboard 分类，改为 Dashboard/Card 卡片列表。</p>
          </div>
        </section>

        <section id="v1-0-1" className="changelog-entry">
          <h2>v1.0.1 — 工作流编辑器模版</h2>
          <ReleaseMeta version="1.0.1" />
          <div className="changelog-block">
            <h3><Link href="/templates/agent-workflow-builder">AI-Chat-05 工作流编辑器</Link></h3>
            <p>将触发器、智能体和条件分支拖到画布上，连接节点并配置每一步。试运行时，画布会依次高亮执行中的节点，运行面板显示各步耗时和结果。</p>
            <ChangelogPreview slug="agent-workflow-builder" caption={false} full />
          </div>
        </section>

        <section id="v1-0-0" className="changelog-entry">
          <h2>v1.0.0 — 正式发布</h2>
          <ReleaseMeta version="1.0.0" />
          <div className="changelog-hero">
            <a href="https://kalosui.com">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/readme/hero.png" alt="面向 AI 智能体的 UI，提供运行、工具调用、审批和对话组件" width="100%" />
            </a>
          </div>
          <p>
            <strong>面向 AI 智能体的 UI。</strong>Kalos UI 是一套以源码分发为主的 React 组件库，覆盖智能体运行、工具调用、审批和对话，也提供产品界面所需的基础组件与完整页面模版。通过 CLI 或 shadcn 注册表按需安装，随后可直接修改源码。支持 Next.js、Vite 和 React Router，使用 TypeScript、Tailwind CSS v4 与 Base UI。
          </p>
          <div className="changelog-block">
            <h3><Link href="/templates/dashboard-card">dashboard-03 卡片列表</Link></h3>
            <p>按运行状态筛选智能体，在卡片和列表视图间切换。打开智能体可查看近期任务、暂停或恢复运行，也可为团队创建新的智能体。</p>
            <ChangelogPreview slug="dashboard-card" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/before-after-slider">Before After Slider 对比滑块</Link>
            </h3>
            <p>
              拖动分隔线对比两张图片的前后效果。分隔线随拖拽速度弯曲，松手后弹性回直。支持触摸和键盘操作。
            </p>
            <ChangelogPreview slug="before-after-slider" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/kalos-file-diff">File Diff 文件差异</Link>
            </h3>
            <p>
              以折叠面板展示代码变更行，支持流式写入与逐行语法高亮。增删行以绿色和红色边缘标注，标题栏展示 diffstat 进度条、增删计数和应用状态。流式写入期间自动展开并滚动到底部，完成后折叠。提供一键复制按钮，悬停或触摸时浮出。
            </p>
            <ChangelogPreview slug="kalos-file-diff" caption={false} full />
          </div>
        </section>

        <section id="v0-3-30" className="changelog-entry">
          <h2>v0.3.30 — Next.js 与 React Router 脚手架修复</h2>
          <ReleaseMeta version="0.3.30" />
          <p>安装器创建 Next.js 项目时会配置 Tailwind CSS v4 的 PostCSS 插件，修复按钮等组件缺少样式的问题。</p>
          <p>React Router 项目补齐默认入口依赖，构建后可用 start 命令启动单页应用。</p>
        </section>

        <section id="v0-3-13" className="changelog-entry">
          <h2>v0.3.13 — 文件树</h2>
          <ReleaseMeta version="0.3.13" />
          <div className="changelog-block">
            <h3>
              <Link href="/components/kalos-file-tree">File Tree 文件树</Link>
            </h3>
            <p>
              以缩进和引导线呈现文件夹层级，展开、收起时带有过渡动画。选中背景随悬停与键盘焦点连续滑动，文件图标按后缀自动匹配。可编辑模式支持新建、重命名、删除和拖拽移动。
            </p>
            <ChangelogPreview slug="kalos-file-tree" caption={false} full />
          </div>
        </section>

        <section id="v0-3-12" className="changelog-entry">
          <h2>v0.3.12 — 智能体会话模版</h2>
          <ReleaseMeta version="0.3.12" />
          <div className="changelog-block">
            <h3>
              <Link href="/templates/agent-thread">AI-Chat-03 智能体会话</Link>
            </h3>
            <p>
              在会话中查看工具调用和任务进度，并为智能体选择下一步操作。任务抽屉显示等待决定的步骤，作答后同步更新进度和决策记录。
            </p>
            <ChangelogPreview slug="agent-thread" caption={false} full />
          </div>
        </section>

        <section id="v0-3-11" className="changelog-entry">
          <h2>v0.3.11 — 仪表盘、AI Chat 模版与智能体概览</h2>
          <ReleaseMeta version="0.3.11" />
          <p>模版详情可在主题按钮左侧选择预览状态。全屏预览沿用当前选择，点击右下角可拖动的显示器按钮即可切换。</p>
          <div className="changelog-block">
            <h3>
              <Link href="/templates/dashboard-analytics">dashboard-01 分析概览</Link>
            </h3>
            <p>比较新老客户的收入贡献，查看商品排行和订单转化。</p>
            <ChangelogPreview slug="dashboard-analytics" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/templates/aichat-start">AI-Chat-01 助手首页</Link>
            </h3>
            <p>从输入框或快捷操作发起对话，在右侧工作区查看生成的文档和表格。</p>
            <ChangelogPreview slug="aichat-start" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/templates/aichat-double-sidebar">AI-Chat-02 双侧边栏AI对话</Link>
            </h3>
            <p>在侧栏切换对话，查看工具调用记录并编辑生成的文件。</p>
            <ChangelogPreview slug="aichat-double-sidebar" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/agent-overview#preview">Agent Overview 智能体概览</Link>
            </h3>
            <p>
              在一个面板中查看单个智能体的工具调用、时间分配、Token
              用量、响应耗时、当前任务进度和下次运行时段。悬停或用方向键查看数据点，拖动即可调整运行窗口。
            </p>
            <ChangelogPreview slug="agent-overview" caption={false} full />
          </div>
          <p>
            Block 的源码和手动安装改用与模版相同的文件树与代码并排视图，文件按 <code>components/blocks/</code>{" "}
            下的完整路径展示。
          </p>
        </section>

        <section id="v0-3-10" className="changelog-entry">
          <h2>v0.3.10 — 面包屑与空状态</h2>
          <ReleaseMeta version="0.3.10" />
          <div className="changelog-block">
            <h3>
              <Link href="/components/kalos-breadcrumb">Breadcrumb 面包屑</Link>
            </h3>
            <p>沿路径返回任一上级页面，可用品牌图标标记工作区。容器变窄时，中间层级自动折入可用键盘操作的省略菜单。</p>
            <ChangelogPreview slug="kalos-breadcrumb" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/kalos-empty-state">Empty State 空状态</Link>
            </h3>
            <p>
              在空列表、搜索结果和未选中内容的面板中提示下一步操作。可替换图标、嵌入按钮，并选择带边框或无边框的布局。
            </p>
            <ChangelogPreview slug="kalos-empty-state" caption={false} full />
          </div>
          <p>分类统计图的默认配色由 Kalos 的浅深主题变量提供。需要自定义时，可在维度配置中指定每个分类的颜色。</p>
        </section>

        <section id="v0-3-8" className="changelog-entry">
          <h2>v0.3.8 — AI 思考状态、分类统计图与 Block</h2>
          <ReleaseMeta version="0.3.8" />
          <div className="changelog-block">
            <h3>Thinking State 思考状态</h3>
            <p>实时显示 AI 思考用时，按顺序展开搜索来源和处理步骤。时间轴可随时折叠，也可在完成后自动折叠。</p>
            <ChangelogPreview slug="kalos-thinking-state" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Breakdown Chart 分类统计图</h3>
            <p>按类别统计记录数或数值总和，可切换堆叠维度，通过柱条浮层和联动表格查看各组明细。</p>
            <ChangelogPreview slug="kalos-breakdown-chart" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/pricing-plans#preview">Pricing Plans 定价方案</Link>
            </h3>
            <p>切换月付或年付，比较各套餐的价格、用量上限和功能。</p>
            <ChangelogPreview slug="pricing-plans" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/logo-marquee#preview">Logo Marquee 品牌滚动条</Link>
            </h3>
            <p>品牌标志横向循环，双行可反向移动，拖动可加速浏览。</p>
            <ChangelogPreview slug="logo-marquee" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/invoice-credit#preview">Invoice &amp; Credit Note 发票与贷项通知单</Link>
            </h3>
            <p>在发票和贷项通知单之间切换，逐项选择抵扣内容、调整金额并核对税额。</p>
            <ChangelogPreview slug="invoice-credit" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/testimonial-wall#preview">Testimonial Wall 客户评价墙</Link>
            </h3>
            <p>客户评价分列滚动，悬停、聚焦或按住时可暂停阅读。</p>
            <ChangelogPreview slug="testimonial-wall" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>
              <Link href="/components/task-board#preview">Task Board 任务看板</Link>
            </h3>
            <p>按状态组织任务，支持拖动卡片、按标题或编号搜索、按标签筛选和编辑详情。</p>
            <ChangelogPreview slug="task-board" caption={false} full />
          </div>
        </section>

        <section id="v0-3-7" className="changelog-entry">
          <h2>v0.3.7 — 智能体交互</h2>
          <ReleaseMeta version="0.3.7" />

          <div className="changelog-block">
            <h3>Permission Request 权限请求</h3>
            <p>在智能体执行操作前展示申请原因和影响明细，支持单次、限时和持续授权，并可撤销授权或重新请求。</p>
            <ChangelogPreview slug="kalos-permission-request" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Response Stream 流式回复</h3>
            <p>逐步呈现智能体回复，支持停止、续写和重试，并展示引导、排队消息及完成后的操作。</p>
            <ChangelogPreview slug="kalos-response-stream" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Collaboration Stream 协作消息流</h3>
            <p>在原对话中聚焦智能体消息，预览交接附件，并通过引用或 @ 点名回复。</p>
            <ChangelogPreview slug="kalos-collaboration-stream" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Usage Meter 用量统计</h3>
            <p>按周期查看分类用量、每日趋势和套餐限制，并可从卡片购买额度。</p>
            <ChangelogPreview slug="kalos-usage-meter" caption={false} full />
          </div>

          <div className="changelog-block">
            <h3>其他更新</h3>
            <p>调浅组件预览在浅色与深色主题下的背景。</p>
          </div>
        </section>

        <section id="v0-3-6" className="changelog-entry">
          <h2>v0.3.6 — AI 会话组件</h2>
          <ReleaseMeta version="0.3.6" />

          <div className="changelog-block">
            <h3>AI Answer AI 回答</h3>
            <p>用来源卡片和行内引用呈现可核查的流式回答，支持停止、重新生成、复制、反馈和追问。</p>
            <ChangelogPreview slug="kalos-ai-answer" caption={false} />
          </div>
          <div className="changelog-block">
            <h3>Context Window 上下文窗口</h3>
            <p>用方格展示模型的 token 占用和容量预警，支持展开并移除附件、压缩会话历史。</p>
            <ChangelogPreview slug="kalos-context-window" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Decision Card 决策卡片</h3>
            <p>在会话中处理编号选择、缩略图方案和审批，支持分页、自定义回答与稍后处理。</p>
            <ChangelogPreview slug="kalos-decision-card" caption={false} full />
          </div>

          <div className="changelog-block">
            <h3>其他更新</h3>
            <ul className="changelog-list">
              <li>Command Menu 预览加入品牌图标和四组中文命令，支持搜索服务名称，并用 ⌘ / Ctrl + 数字执行推荐操作。</li>
              <li>主导航和文档、组件侧栏悬停时，背景会像 Select 一样在条目间滑动。</li>
            </ul>
          </div>
        </section>

        <section id="v0-3-5" className="changelog-entry">
          <h2>v0.3.5 — 新组件与预览更新</h2>
          <ReleaseMeta version="0.3.5" />
          <p>新增 9 个组件，均可按需安装或随完整组件库安装。</p>

          <div className="changelog-block">
            <h3>Stepper Form 分步表单</h3>
            <p>将表单拆成多个步骤，支持逐步校验、返回编辑、提交前复核和异步提交。</p>
            <ChangelogPreview slug="kalos-stepper-form" caption={false} />
          </div>
          <div className="changelog-block">
            <h3>OTP Input 验证码输入</h3>
            <p>分格输入验证码，支持整段粘贴、短信自动填充、验证反馈和重发倒计时。</p>
            <ChangelogPreview slug="kalos-otp-input" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Color Picker 颜色选择器</h3>
            <p>提供弹层与内嵌面板，支持拖动或键盘选色、HEX / RGB 输入、预设和透明度。</p>
            <ChangelogPreview slug="kalos-color-picker" caption={false} />
          </div>
          <div className="changelog-block">
            <h3>Dropzone 文件上传</h3>
            <p>提供拖放区与上传按钮，支持多文件添加、格式和大小校验、实时进度、失败重试及移除。</p>
            <ChangelogPreview slug="kalos-dropzone" caption={false} full />
          </div>
          <div className="changelog-block">
            <h3>Combobox 搜索选择器</h3>
            <p>搜索并多选分组选项，支持键盘切换、移除已选标签和创建新选项。</p>
            <ChangelogPreview slug="kalos-combobox" caption={false} />
          </div>
          <div className="changelog-block">
            <h3>Toast 轻提示</h3>
            <p>以胶囊样式显示操作反馈，支持堆叠、自动关闭、滑动关闭和异步结果。</p>
            <ChangelogPreview slug="kalos-toast" caption={false} />
          </div>
          <div className="changelog-block">
            <h3>Text Area 多行文本输入</h3>
            <p>支持自动增高、字数统计、拖动或键盘调整高度，以及快捷提交。</p>
            <ChangelogPreview slug="kalos-text-area" caption={false} />
          </div>
          <div className="changelog-block">
            <h3>Drawer 抽屉</h3>
            <p>支持从四边滑入和拖拽关闭，可用于表单，提供加载、校验和确认状态。</p>
            <ChangelogPreview slug="kalos-drawer" caption={false} />
          </div>
          <div className="changelog-block">
            <h3>Notification 通知</h3>
            <p>支持内联堆叠与四角浮动，可为通知添加自定义图标和异步操作。</p>
            <ChangelogPreview slug="kalos-notification" caption={false} />
          </div>

          <div className="changelog-block">
            <h3>其他更新</h3>
            <ul className="changelog-list">
              <li>
                组件导航保留最近一批新增组件的蓝点，直到下一批新组件正式发布。首页更新轨道和网格预览，加入
                Avatar、Input、Select、Button 与 Notification。
              </li>
              <li>
                Select 支持带图标、说明和禁用状态的选项，可开启清空。日期范围选择器的英文名称改为 Range Picker，和
                Combobox 一同调整外框焦点样式。
              </li>
              <li>Table 纵向滚动时固定表头和分页区，横向滚动时同步表头与数据列。</li>
              <li>Dropdown Menu 和 Popover 更新主预览。Popover 支持自定义触发内容及按钮属性。</li>
              <li>统一 API 表格列宽，修复代码行号换行及选择浮层遮挡站点导航的问题。</li>
            </ul>
          </div>
        </section>

        <section id="v0-3-4" className="changelog-entry">
          <h2>v0.3.4 — Table 内嵌分页</h2>
          <ReleaseMeta version="0.3.4" />
          <p>
            修复分页器与表格分离的问题：Table 新增 pagination
            插槽，分页器位于表格容器底部，共用背景、圆角和外框。scrollAreaProps
            支持限制内容区高度；仅表格内容滚动，分页区保持可见。翻页与切换每页条数时重置内容区滚动位置，并保留分页控件焦点。
          </p>
          <p>同步更新分页示例、完整 TSX 用法、API 与 AI Skill；新增属性均可选，现有 Table 调用无需修改。</p>
          <p>
            验证：Lint、类型检查、完整构建与 Table / Pagination 的 11 项测试通过；已在桌面和 390px
            窄屏核验容器外框、独立滚动、翻页焦点、每页条数切换与末页边界。正式站点的内嵌分页和 Table
            注册表已核验；Figwrite 已同步并读回核验 15 个分页变体及浅深主题布局。
          </p>
        </section>

        <section id="v0-3-3" className="changelog-entry">
          <h2>v0.3.3 — Pagination 与 Badge 中文预览</h2>
          <ReleaseMeta version="0.3.3" />

          <div className="changelog-block">
            <h3>Badge 徽标</h3>
            <p>用圆角标签标记任务状态，支持浅色、实色和无背景样式，以及图标、圆点与计数。</p>
          </div>
          <div className="changelog-block">
            <h3>Pagination 分页器</h3>
            <p>为列表和表格提供翻页、每页条数切换和简洁模式，窄屏自动收起页码。</p>
            <ChangelogPreview slug="kalos-pagination" caption={false} />
          </div>

          <div className="changelog-block">
            <h3>其他更新</h3>
            <p>Table 详情新增分页示例，安装器支持按需安装 Pagination。</p>
          </div>
        </section>

        <section id="v0-3-2" className="changelog-entry">
          <h2>v0.3.2 — 组件预览与旧路由清理</h2>
          <ReleaseMeta version="0.3.2" />
          <ul className="changelog-list">
            <li>修复 Skeleton 缩放预览中切换 Data / Loading 时的高亮偏移与宽度异常。</li>
            <li>对齐 Skeleton 列表图标与首行占位条，并同步调整 Data 状态的图标位置。</li>
            <li>移除旧品牌组件页与注册表地址的兼容重定向，统一使用 Kalos UI 地址。</li>
            <li>更新部署规范：按用户发布指令直接提交、推送和部署，无需额外人工审核；保留发布前验证与更新日志维护。</li>
          </ul>
        </section>

        <section id="v0-3-1" className="changelog-entry">
          <h2>v0.3.1 — 组件扩展与安装升级</h2>
          <ReleaseMeta version="0.3.1" />
          <p>新增日期、时间、表格和加载反馈等组件，统一安装入口，并更新 AI 工具栏与文档体验。</p>

          <div className="changelog-block">
            <h3>日期与时间选择</h3>
            <p>
              新增 Date Picker、Range Picker 和 Time
              Picker。星期按一至日显示，支持日期与时间限制、键盘操作和弹层动画；日期范围支持悬停预览，仅在应用后保存，关闭时丢弃未应用的选择，并支持清空。
            </p>
            <ChangelogPreview slug="kalos-date-range-picker" />
            <div className="changelog-preview-grid">
              <ChangelogPreview slug="kalos-date-picker" />
              <ChangelogPreview slug="kalos-time-picker" />
            </div>
          </div>

          <div className="changelog-block">
            <h3>Skeleton 与 Spinner</h3>
            <p>
              骨架屏保留内容布局，提供同步扫光与延迟淡入；加载指示器使用持续旋转的细圆弧，跟随文字颜色，并支持多种尺寸。
            </p>
            <div className="changelog-preview-grid changelog-preview-grid--loading">
              <ChangelogPreview slug="kalos-skeleton" />
              <ChangelogPreview slug="kalos-spinner" />
            </div>
          </div>

          <div className="changelog-block">
            <h3>Table</h3>
            <p>
              新增可排序、筛选和编辑的表格。默认示例增加 Options 操作，与 Dropdown Menu
              共用菜单项；提供带表格线模式，合并单元格采用表格线。单元格文字溢出时显示省略号，仅在实际溢出时通过 Tooltip
              展示完整内容。
            </p>
            <ChangelogPreview slug="kalos-table" caption={false} />
          </div>

          <div className="changelog-block">
            <h3>更多组件与交互</h3>
            <p>
              新增 Dropdown Menu、Number Input、Hover Card 和 Tooltip，更新头像与卡片示例。悬停卡片初始保持关闭，悬停或键盘聚焦时展开。
            </p>
            <div className="changelog-preview-grid">
              <ChangelogPreview slug="kalos-dropdown-menu" />
              <ChangelogPreview slug="kalos-number-input" />
            </div>
            <ChangelogPreview slug="kalos-hover-card" full />
            <div className="changelog-preview-grid">
              <ChangelogPreview slug="kalos-tooltip" />
              <ChangelogPreview slug="kalos-segmented-control" />
            </div>
          </div>

          <div className="changelog-block">
            <h3>统一安装与 AI 接入</h3>
            <p>
              基础库统一为 Base UI，移除 Radix UI 与 React Aria
              的实现、依赖和切换入口。安装器保留宿主项目的主题、目录与别名；已有其他基础库的项目需先手动迁移。
            </p>
            <ul className="changelog-list">
              <li>
                组件工具栏增加主题切换、刷新、Claude、Codex、Cursor、v0、MCP 与复制。AI 入口携带经过 URL
                编码的中文提示词，主题切换沿用顶部导航的圆形展开动画。
              </li>
              <li>
                新增 MCP 配置文档及 Claude Code、Codex、Cursor 的项目配置；通过 shadcn MCP
                检索组件、查看信息与依赖并生成安装命令。
              </li>
            </ul>
          </div>

          <div className="changelog-block">
            <h3>网站与文档</h3>
            <ul className="changelog-list">
              <li>
                组件总览自动缩放较大的表单和表格。Dropdown Menu
                使用独立“更多菜单”按钮预览；组件详情的安装介绍省略基础库名称。
              </li>
              <li>
                首页轮播改为 Kalos UI、Base UI、Template，固定轮播区域宽度，前面的文字保持原位；精简首页介绍与 Skill
                文档入口。
              </li>
              <li>
                设计基础导航按章节滚动定位，“在项目中使用”改为“使用变量”；左侧导航使用细浅灰滚动条，长菜单保持单行，切换页面时保留滚动位置。
              </li>
              <li>
                组件详情统一使用英文主标题与中文小标题；API
                表格内单个标签完整展示且不换行，较长的使用代码限制高度并支持滚动。
              </li>
              <li>
                新增更新日志导航及历史记录，按更新主题介绍功能并展示组件预览；每次部署前整理更新清单，经过审核确认后再部署。
              </li>
            </ul>
          </div>
        </section>

        <section id="v0-2-0-fixes" className="changelog-entry">
          <h2>v0.2.0 — 搜索与浮层修复</h2>
          <div className="changelog-meta">
            <time dateTime="2026-11-13">2026年11月13日</time>
            <span>Git 记录 · 后续修复</span>
          </div>
          <ul className="changelog-list">
            <li>修复全站搜索命中设计系统章节时的异常。</li>
            <li>统一当时各基础库的 Popover 退出动画，并同步到可安装源码。</li>
          </ul>
        </section>

        <section id="v0-2-0" className="changelog-entry">
          <h2>v0.2.0 — 初始化安装器与 Form</h2>
          <div className="changelog-meta">
            <time dateTime="2026-11-12">2026年11月12日</time>
            <span>Git 记录</span>
          </div>
          <p>
            安装器新增 init，可创建 Next.js、Vite、React Router 项目，选择项目名与包管理器并安装完整组件库；add
            继续支持已有项目。
          </p>
          <div className="changelog-block">
            <h3>Form</h3>
            <p>新增表单组件，支持字段校验、错误反馈与可选提示，完整安装清单扩展为 16 个组件。</p>
            <ChangelogPreview slug="kalos-form" caption={false} />
          </div>
          <ul className="changelog-list">
            <li>整合快速开始中的安装、框架接入和组件用法，注册表配置拆为独立文档，增加上一章与下一章导航。</li>
            <li>调整 Popover 的基础内容、对齐和筛选表单示例，统一控件样式；修复可安装进度条未完成一端的圆角。</li>
          </ul>
        </section>

        <section id="v0-1-2" className="changelog-entry">
          <h2>v0.1.2 — Alert Dialog</h2>
          <div className="changelog-meta">
            <time dateTime="2026-11-11">2026年11月11日</time>
            <span>Git 记录</span>
          </div>
          <p>新增确认对话框，支持取消、确认及受控打开状态，完整安装清单扩展为 15 个组件。</p>
          <ChangelogPreview slug="kalos-alert-dialog" caption={false} />
          <p>Dialog 增加底部操作区与受控状态；统一组件尺寸、圆角、阴影和聚焦样式。</p>
        </section>

        <section id="v0-1-1" className="changelog-entry">
          <h2>v0.1.1 — Command Menu 与 Popover</h2>
          <div className="changelog-meta">
            <time dateTime="2026-11-10">2026年11月10日</time>
            <span>Git 记录</span>
          </div>
          <p>
            完整安装清单加入 Command Menu 与 Popover，从 12 个组件扩展为 14 个；品牌更名为 Kalos
            UI，更新圆盘标志、字标与网站资源，首页及导航加入圆形主题切换效果。
          </p>
          <ChangelogPreview slug="kalos-command-menu" full>
            <CommandMenuDemo compact={false} autoFocus={false} />
          </ChangelogPreview>
          <ChangelogPreview slug="kalos-popover" />
        </section>

        <section id="v0-1-0" className="changelog-entry">
          <h2>v0.1.0 — 按需安装组件源码</h2>
          <div className="changelog-meta">
            <time dateTime="2026-11-10">2026年11月10日</time>
            <span>Git 首次收录</span>
          </div>
          <p>
            提供站点托管的 CLI 安装包，可向已有项目按需安装组件，保留已有主题与路径别名，并支持 dry-run 查看安装命令。
          </p>
          <p>
            完整安装清单包含
            Button、Input、Card、Badge、Switch、Checkbox、Tabs、Accordion、Dialog、Select、Progress、Avatar Stack，共 12
            个组件。
          </p>
        </section>

        <section id="initial" className="changelog-entry">
          <h2>2026年11月 — 网站初版</h2>
          <div className="changelog-meta">
            <time dateTime="2026-11-09">2026年11月9日</time>
            <span>Git 记录</span>
          </div>
          <p>
            建立组件注册表、组件预览与中文文档，提供源码和安装入口；加入首页开场动画、轨道卡片、交互演示与 AI Skill。
          </p>
        </section>

        <DocsPagination current="/docs/changelog" />
      </article>
      <OnThisPage links={links} />
    </div>
  );
}
