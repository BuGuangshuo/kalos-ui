<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Kalos UI 项目规范

## 项目定位与技术栈

- Kalos UI 是可安装源码的 React 组件库，支持 Next.js、Vite 和 React Router，网站提供组件预览、源码、安装入口和中文文档。
- 使用 Next.js App Router、React、TypeScript、Tailwind CSS v4 和 shadcn/ui。以 `package.json` 中的实际版本为准；修改 Next.js 代码前先读上方要求的本地文档。
- 本仓库使用 Node.js 24.x 与 pnpm 10，安装依赖使用 `pnpm install --frozen-lockfile`。仓库只维护 `pnpm-lock.yaml`；产品文档和安装器仍支持 npm、pnpm、yarn、bun。
- 统一使用 Base UI，保留其原生 API；不再提供其他基础库的实现或切换入口。

## 设计与文案

**Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.**

**避免不必要的次要标签和描述，让布局本身来传达信息。**

- 默认不加辅助描述。先通过分组、间距、对齐、控件标签和状态建立层次，再判断是否需要文字。
- 每条辅助文案都必须提供新信息：输入约束、非显而易见的影响、校验原因、恢复方法等。删除后仍不影响理解和操作的内容，应删除。
- 不复述控件标签，不解释常见操作，不给每个示例、卡片、区块机械添加副标题、提示或总结。
- 不使用“让想法发生”“每一步更近一点”等套话填充组件示例。优先使用简短、具体的名称、数据与操作。
- 例如：邮箱字段只保留“邮箱地址”和输入框；“消息通知”开关无需再解释接收通知；“开发框架”选择器无需追加“选择基础框架”。
- `hint`、`description` 等可选属性继续支持，但默认示例省略；确有需要时再传入。不要为了展示属性而添加无用文案。
- 必须保留字段标签、图标按钮的可访问名称、对话框标题、必要的格式约束、错误与操作结果。精简文案不等于删掉语义或隐藏错误。
- 组件名称及其中英文对应、必要的 API 说明、安装选择提示可以保留；避免在同一界面重复显示已经由导航、标签页或分组表达的信息。
- 中文为默认界面语言；文档、示例和 AI Skill 应遵守同一原则。文档直接说明 Kalos UI 的真实安装与接入步骤，不跳转到 shadcn 的配置参考；保留必要的依赖与许可说明，示例要能独立理解。

## 视觉与交互

- 组件采用细边框、轻阴影、紧凑圆角、白色表面和连续的状态过渡。设计变量统一维护在 `design/tokens.json`、`design/component-tokens.json`，由 `scripts/build-component-styles.mjs` 生成共享控件样式；`app/globals.css`，Figma 变量及样式同步更新。
- 进度条填充层与外侧轨道使用相同的圆角，未完成进度的末端也保持圆角。
- 默认控件高度 32px；按钮圆角 6px，输入与选择控件 7px，卡片/弹层 12px，页面容器 20px。开关为 32×20px，复选框为 16px、圆角 4.5px；菜单圆角 10px、选项圆角 6px；分段控件圆角 8px、内边距 2px；保留语义颜色和组件 variant。
- Dialog 桌面最大宽度 480px、窄屏两侧至少留白 16px；外边缘与外阴影复用 Popover 的浅深主题弹层变量，不再叠加实体外边框；动画固定缩放合成层，避免细阴影在缩放与结束时重绘跳变。打开和关闭以 450ms 在 95% 缩放与完整尺寸之间淡入淡出；弹层缓动为 `cubic-bezier(0.22, 1, 0.36, 1)`。Footer 不设分隔线，内边距为上 0、左右和底部 16px，桌面按钮组右对齐、间距 8px，窄屏纵向反排；不叠加灰色背景。标题栏内边距为上 16px、右 12px、下 0、左 20px，标题为 15px / 22px、字重 500，与可选描述间距 4px，为右上关闭按钮预留 40px；内容区内边距为上 12px、左右和底部 20px，表单项间距 14px；输入框、按钮及弹窗圆角沿用本组件库规范。标准演示包含两个输入项和带取消、确认按钮的底部操作区。
- 组件及右侧详情内容的样式迭代不得改变站点整体框架。保持现有导航、侧栏宽度及页面背景结构，不擅自增加外层灰色画布、圆角页面壳或重排全站布局。
- 顶部主导航只展示“首页 / 文档 / 组件 / 模版”；模版目录位于 `/templates`，详情路径为 `/templates/<slug>`，预览工具栏的全屏按钮紧随主题按钮。Block 位于组件目录的 Block 分组，详情路径为 `/components/<slug>`。组件概览及详情不展示基础库切换栏，不提供框架切换。
- 模版在 `lib/templates.ts` 登记独立的安装名，和组件、Block 共用安装面板与 CLI。模版展示名称采用“分类/英文名”格式（如 `Dashboard/Analytics`、`AIChat/Start`、`Agent/WorkflowBuilder`），英文名用 PascalCase，必要时以连字符区分变体（如 `Dashboard/Mix-A`、`Agent/AI-WorkflowBuilder`），配中文标题；左侧模版菜单只显示斜杠后的英文名与中文标题。路由、安装名和源码目录由展示名转为小写连字符（`Dashboard/Mix-A` → `/templates/dashboard-mix-a`、`add dashboard-mix-a`），组件名为 `Kalos` 加 PascalCase（`KalosDashboardMixA`）。模版目录分为“Dashboard”与“Agent”两类。模版分发 React 源码，站点预览所需的框架路由留在网站内。
- 组件详情提供可复制的 CLI / 手动安装方式、包管理器切换、带语法高亮与行号的使用示例、API 表格和必要的键盘说明。不添加“使用场景”“可访问性”独立介绍区块；组件本身仍保留完整的可访问语义。内容反映实际支持的功能，不照搬不存在的属性或行为。
- 所有组件详情的英文名称作为前方主标题，中文名称作为后方小标题；左侧组件导航切换页面时保留滚动位置。
- 保持中性黑白风格、浅色与深色主题。不要用硬编码颜色覆盖语义状态；布局使用 flex/grid 与 gap。
- 参考其他项目的设计时，将选用的具体值写入 Kalos 的设计 token。组件和分发产物使用本地 token，独立于参考项目的文件、资源路径和 CSS 变量。
- 界面、正文与标题使用 Roboto，中文依次回退 PingFang SC、Hiragino Sans GB、Microsoft YaHei，完整字体栈维护在全局样式及字体变量中。正文与按钮默认 400，标题 500–600，代码使用系统等宽字体。控件、表单标签、导航和正文统一为 13px / 20px，12px 辅助文字和独立标题层级按用途保留。Dialog 另按上方弹窗规范处理。
- 顶部搜索使用图标入口，点击或 ⌘/Ctrl+K 打开 Command Menu。全站索引从页面正文、列表说明及 API 描述生成，排除导航、标题、代码块与代码示例；结果提供正文命中上下文并高亮搜索词，不能只检索菜单和关键词。
- Command Menu 标题为 13px / 20px，正文匹配上下文作为辅助文字使用 12px / 18px；图标与标题首行居中对齐。搜索栏、分组标题、列表图标与底栏保持统一的 16px 内容缩进。安装方式 Tab 与内容区之间保留 16px 间距。
- Command Menu 保留方向键、Enter、Esc、Tab 分组导航，输入焦点不跳到结果列表；背景与 Select 一样以 180ms 连续滑动。没有结果的分组不渲染。
- Popover 操作列表与 Select 复用背景滑动机制：同一背景在可用项之间连续移动，禁用项不参与键盘导航或动作，关闭后恢复触发器焦点。
- 文本选区使用独立的 `selection-background` / `selection-foreground` 语义变量，浅深主题分别定义；不得复用白色表面变量或过淡的 hover 背景，正文、代码与输入选区必须清晰可辨。
- 输入与选择控件共享同一套表面和状态样式；聚焦边缘以 80ms 快速渐入，悬停不得覆盖聚焦态，焦点离开后再淡出。Select 展开、操作下拉列表和选择完成后均保持聚焦边缘，直到焦点移到别处；点击外部关闭下拉后应淡出边缘，不能因基础库返回触发器焦点而重新点亮；组件在浮层内外保持一致。输入与选择控件不叠加实体边框，使用 0.5px 边缘与单层轻阴影；白底次要、描边和图标按钮同样只使用单层轻阴影，不叠加贴边微阴影。hover / focus 切换独立阴影变量。选择器背景滑动 180ms，分段指示器 200ms，开关滑块 260ms；实际颜色、阴影、浅深主题值以组件变量文件为准。
- Alert Dialog 最大宽度 400px，窄屏两侧至少留白 16px；使用 `alertdialog` 语义，默认聚焦取消，点击遮罩不关闭；确认按钮使用主要按钮的危险色状态；内容区统一内边距 20px，不设 Footer 分隔线或独立 Footer 内边距，按钮间距 12px。按钮预览包含危险态与禁用态，禁用按钮不响应操作。
- 品牌使用 黑色折线标志（`components/ui/kalos-workspace-logo.tsx`）与 Kalos UI 字标。共享路径维护在 `lib/brand.ts`、`lib/brand-icon.ts`，静态资源由脚本生成。
- 开场图标与字标同步：先描空心轮廓，再填实，最后归位到导航栏。不要恢复字形重叠的内部线条。
- 组件动效按设计完整播放，不额外适配“减少动态效果”设置；计时器、订阅和动画循环应在卸载时清理。
- 必须保留键盘操作、焦点管理、禁用/加载语义、标签与控件关联。不要用占位符代替标签。
- Input / Select 的可见标签保留与控件的可访问关联，但点击标签区域不激活、展开或聚焦控件。
- 未显式指定自动聚焦时，不自动聚焦 Input、Select 等表单控件。Popover、Dialog 打开后默认聚焦容器，保留 Tab 导航、Escape 关闭与关闭后焦点返回；显式的 `autoFocus` 或指定焦点行为才聚焦对应控件。
- 不为没有描述的对话框编造说明以消除警告；正确处理可选描述的 ARIA 关联，保留标题与关闭行为。

## 目录与修改入口

| 路径 | 职责 |
| --- | --- |
| `app/` | 网站页面、文档、元数据和全局样式 |
| `components/ui/` | 基于 Base UI 的 shadcn 基础组件 |
| `components/demo-content.tsx` | 组件预览与示例文案 |
| `components/demos.tsx`、`*-demos.tsx` | 组件预览 |
| `components/home/` | 首页、开场动画、交互演示 |
| `registry/kalos/` | 可分发的 Base UI 组件 |
| `lib/catalog.ts` | 组件目录、依赖、API 与使用示例 |
| `lib/search-content.json`、`scripts/build-search-index.mjs` | 从真实正文生成的搜索索引；构建和启动开发服务时自动更新 |
| `lib/site.ts` | 站点名称、GitHub 与正式站点地址 |
| `packages/cli/`、`lib/installer.ts` | 终端安装器与页面命令生成 |
| `scripts/` | 品牌、安装包、注册表生成与验证 |
| `skills/kalos-ui/` | 对外分发的 AI Skill 与参考文档 |

## 代码与组件约定

- 使用 TypeScript 和已有的 `@/` 路径别名；复用现有组件、工具与目录，不为小改动引入新依赖或抽象层。
- 页面默认保持 Server Component；需要状态、事件或浏览器 API 的部分才使用 `"use client"`。独立读取可并行执行，避免无必要的数据和组件重复加载。
- 组件导出为 `KalosXxx`，文件及注册表条目使用 `kalos-*`。基础组件使用 `components/ui/` 下的统一文件名。
- 修改组件时核对 Base UI 行为、Props 与示例，不引入无意的 API 差异或框架迁移。
- 可选辅助内容不传时不占位；有错误时优先显示错误。控件 ID 使用稳定且唯一的生成方式，ARIA 不引用不存在的节点。
- 不随手改写无关组件或用户未完成的修改；不把注册表组件和首页演示专用代码耦合。

## 安装与生成产物

- Agent、Block 和基础组件沿用模版的源码分发方式。详情页主预览、“源码”文件树、CLI 与手动安装共用同一份 Demo 源码。安装时直接提供可运行的 Demo 入口、可复用组件实现、示例数据、样式、资源及所需依赖，不依赖文档站专用路由或内部模块。
- “源码”复用模版的可折叠文件树，按安装后的目录层级展示，默认打开 Demo 入口，支持逐文件查看和复制。“使用”保留组件的基本调用示例，“API”保留可复用组件的属性、类型、默认值与说明。安装后应能按示例独立导入组件。
- 详情页各 AI 工具、MCP 和复制入口的提示词或安装指令须与当前分发内容一致，引导工具安装并渲染同一份 Demo。安装名、入口路径或导出名变更时同步更新，避免工具仅安装底层组件或根据基础用法重写预览。

- 首页只展示 init 初始化命令和包管理器切换，不展示“新建项目 / 已有项目”切换。文档和终端保留两种安装方式：init 选择脚手架、项目名和包管理器，add 安装到已有项目。预览、源码和 API 统一使用 Base UI。
- init 支持 Next.js、Vite、React Router，在新目录中创建脚手架和完整组件库；add 识别已有框架与包管理器并检查 Base UI 配置，保留宿主项目的主题、目录和别名；不静默迁移基础库。交互及非交互运行默认使用 Base UI，拒绝向其他基础库配置中静默安装。
- 站点 URL 统一读取 `lib/site.ts`，自定义部署使用 `NEXT_PUBLIC_SITE_URL`。生成脚本必须使用相同来源，不写入本机路径或遗留域名。
- `registry.json`、`public/registry*.json`、`public/r/**`、`packages/cli/manifest.json` 和 `public/cli/*.tgz` 都是生成产物。修改源组件、目录或生成脚本后重新生成，不直接修补产物。
- 品牌 SVG 和 favicon 同样由脚本生成；修改共享路径后运行 `pnpm brand:build`。
- 发布新的安装器版本时递增 `packages/cli/package.json` 版本，运行 `pnpm build` 重新生成安装包，并在完成 git 提交和部署后执行 `cd packages/cli && npm publish --access public` 将新版本同步到 npm registry。不要在既有版本上悄悄发布不同实现。
- 保留上方 Next.js 自动管理的规则块和仓库中的授权文件。

## 更新日志与部署

- 版本更新内容统一维护在 `app/docs/changelog/page.tsx`，文档左侧“使用指南”保留“更新日志”入口；未部署的改动标为“待发布”。历史内容依据 Git 提交、安装包或可核实的发布记录整理，不将 Git 日期直接当作部署日期。
- 更新日志按“版本号 + 更新主题”组织，以简短正文和必要的变更列表说明内容。每个新组件只用一小段话概括主要用途与能力。API 与实现细节放在组件文档，逐项验证结果记入发布核验记录。
- 新增组件配可交互预览，复用现有演示和自适应布局。验证码输入、文件上传等依赖完整流程的组件复用详情页主预览，确保窄屏也能看到完整内容并操作。已有组件标题时，预览不重复展示组件名称。
- 组件导航仅以蓝点标记新增组件。纯修复或文档版本保留上一批蓝点，下一批新组件正式发布时替换。
- 每次部署前完成本次改动、本地验证和更新日志整理，记录版本、变更内容、兼容性影响与验证结果。
- 用户要求提交、推送或部署时，完成必要验证后直接执行已授权的操作，不增加人工审核或再次确认步骤；会触发 GitHub / Vercel 自动部署的推送或合并同样适用。
- 部署成功并核实结果后，才将对应“待发布”内容改为正式版本记录，填写实际部署日期；失败或尚未部署时保留待发布状态，并在交付中说明。

## Figma 同步

- Figma 的读取、创建和更新统一使用 **Figwrite MCP 插件**（本机服务包为 `@figwright/mcp`），不另换其他 Figma 集成。
- 更新前通过 `ping` 确认插件连接，并确认目标文件；多个文件连接时明确选择并锁定本次文件，避免修改其他设计稿。
- 先读取文件已有的组件、变量、文本和效果样式，再同步代码中的设计。优先复用组件实例并绑定变量，不重复绘制或硬编码已有的设计值。
- 页面和组件样式变更应同步到对应 Figma 页面、组件及其状态；使用自动布局，保持命名、层级和变体一致。
- 站点只展示 React 组件；Next.js、Vite 和 React Router 共用源码与 API，不增加重复的框架切换。左上品牌与侧栏菜单文字左对齐，在导航高度内垂直居中，使用紧凑尺寸。侧栏顶部不额外叠加间距；组件菜单英文在前、中文紧随其后，分类标题使用弱文字色与分隔线。
- 更新后截图或读回核验，确认布局、尺寸、文案与网页一致。连接中断或目标文件不可用时明确说明，不能声称已同步。

## 验证与交付

- 修改正文后运行 `pnpm search:build`；修改索引提取或检索逻辑后运行 `pnpm search:test`。`lib/search-content.json` 是生成产物，不手工维护正文副本。
- 代码修改运行 `pnpm lint`；类型验证使用 `pnpm typecheck`。`pnpm build` 包含注册表生成、schema/源码校验、安装包生成、Next.js 类型检查与生产构建。
- 修改注册表或分发组件后运行 `pnpm registry:build`，或直接运行完整构建。修改安装器逻辑后运行 `pnpm cli:test`，并验证实际命令或 `--dry-run`。
- 文案、样式等低风险改动无需添加机械复述实现的测试；按受影响的行为选择验证，避免无意义重复运行检查。
- Kalos UI 是 PC 端组件库。UI 改动默认只在桌面浏览器中查看真实页面，检查布局、Base UI 组件和相关交互。除非用户明确要求，否则不检查移动端或窄屏布局。涉及对话框时验证标题、打开、关闭与 Escape；涉及表单时验证标签不会激活或聚焦 Input / Select，以及输入和错误反馈。
- 以截图核对布局，不只凭编译通过判断视觉结果。精简文案后检查是否出现空白占位、错误引用或可访问性警告。
- 交付说明写明实际改动、验证结果及尚未完成的发布步骤，区分本地完成与线上已生效。

- 安装、框架接入与组件用法保持在同一篇快速开始文档中；注册表配置使用独立介绍页，并在左侧“使用指南”分组中列出。实际文档页面与组件详情均使用统一的上一章 / 下一章导航；React 使用示例与源码默认以 TSX 高亮，命令、JSON、CSS 分别显式指定格式。

- 左侧“使用指南”导航链接独立介绍页面；“设计基础”按设计系统的章节列出锚点，点击后滚动到 /docs/tokens 中对应的位置。右侧“本页内容”与左侧共用章节名称。底部上一章 / 下一章仍按独立页面顺序导航。

- “快速开始”位于左侧“使用指南”分组内；设计变量页面对外名称为“设计系统”，变量定义和 /docs/tokens 路径保持不变。

- 快速开始中的“框架接入”使用两列图标卡片，仅展示Next.js、Vite、React Router，不展开框架差异说明。

- 组件演示使用联系人、文档、文件上传等通用内容，不使用“项目”业务文案。Dialog 使用“姓名 / 邮箱地址”字段和 placeholder，每次打开保持空值。源码与使用示例保留真实 TSX 和类型，以 React 格式高亮展示。

- Popover 的基础内容、左 / 中 / 右对齐、浮层表单示例分区独立展示；基础浮层使用尺寸内容，浮层表单由“更多筛选”触发，弹层默认与触发按钮左对齐，浮层内标题为 16px 的“更多筛选”，包含六个筛选项，每行两项，以及“取消 / 筛选”按钮组，不展示操作列表或 RTL 示例。弹层和控件复用 Kalos 的现有样式与设计变量。
