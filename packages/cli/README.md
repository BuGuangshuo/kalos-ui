# Kalos UI CLI

统一安装 Base UI 组件源码，支持 Next.js、Vite 与 React Router。

```bash
kalos-ui init my-app --template vite --package-manager npm --yes
kalos-ui add
kalos-ui add button dialog
kalos-ui add dashboard-analytics
kalos-ui add --dry-run
```

`init` 选择脚手架、项目名与包管理器，在新目录创建项目并安装全部组件和主题。`add` 识别已有框架与包管理器，保留主题、目录和别名；已有项目需配置 TypeScript、Tailwind CSS 与路径别名。两种方式均默认使用 Base UI，`--base base` 为可选参数。

Agent、Block 和基础组件会同时安装详情页 Demo、组件实现、样式和示例数据。运行 `npx kalosui@latest add button` 后，可从 `@/components/demos/button` 导入默认导出，或从 `@/components/ui/kalos-button` 导入 `KalosButton`。安装器会保留已有文件并列出内容不同的路径。

模版按名称单独安装。Next.js、Vite 和 React Router 均可运行 `kalos-ui add dashboard-analytics`，然后从组件目录的 `templates/dashboard-analytics` 导入 `KalosDashboardAnalytics`，在所需页面渲染。

已有其他基础库的项目须先迁移。安装器不会自动改写其基础库配置。`--dry-run` 只显示命令，不修改项目。

`--framework next|vite|react-router` 可覆盖框架识别；`--registry URL` 指定注册表站点；`--cwd` 指定工作目录。运行 `kalos-ui --help` 查看完整参数。
