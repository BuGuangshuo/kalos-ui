const shared = [
  ["className", "string", "—", "根元素的附加类名。"],
  ["style", "CSSProperties", "—", "设置容器尺寸或覆盖颜色变量。"],
] as const;

function inspectProps(mirror: boolean) {
  return [
    ["playing", "boolean", "true", "自动切换选区，关闭时固定显示第一行。"],
    ["hold", "number", "1600", "选区显示后的停留时间（毫秒）。"],
    ["delay", "number", "600", "首次显示选区前的等待时间（毫秒）。"],
    ["mirror", "boolean", String(mirror), "反转倾斜和渐隐方向，将边缘标注移至右侧。"],
    ["flat", "boolean", "false", "取消透视倾斜。"],
    ...shared,
  ] as const;
}

export const visuals = [
  {
    category: "Illustrations", slug: "kalos-agent-mode", href: "/visuals/agent-mode",
    english: "Agent Mode", title: "智能体模式", component: "KalosAgentMode",
    description: "光标点击 Agent 按钮，像素图标亮起，输入提示切换为任务指令。",
    props: [
      ["active", "boolean", "—", "固定开启或关闭，省略时跟随鼠标悬停。"],
      ["placeholder", "string", "问点什么", "关闭时的输入提示。"],
      ["agentPlaceholder", "string", "给智能体分配任务", "开启时的任务提示。"],
      ["label", "string", "Agent", "按钮文字。"],
      ["agent", "string", "agent", "决定九宫格像素图案的标识。"],
      ...shared,
    ],
  },
  {
    category: "Illustrations", slug: "kalos-inspect-agent-card", href: "/visuals/inspect-agent-card",
    english: "Inspect Agent Card", title: "智能体卡片标注", component: "KalosInspectAgentCard",
    description: "依次标注智能体信息、任务和费用，展示行宽、内边距与对齐线。",
    props: [
      ["agent", "InspectAgent", "Coder", "设置 name、model、avatar、tools、task、status、cost 和 time。状态支持 running 和 done。"],
      ["above", "InspectAgent | null", "Researcher", "上方渐隐的智能体卡片，传 null 隐藏。"],
      ...inspectProps(false),
    ],
  },
  {
    category: "Illustrations", slug: "kalos-inspect-composer", href: "/visuals/inspect-composer",
    english: "Inspect Composer", title: "输入框标注", component: "KalosInspectComposer",
    description: "选框从消息移到工具栏，再标注上方输入框的应用连接区。",
    props: [
      ["message", "string", "Ask the agents to ship the new pricing page", "输入框中的消息。"],
      ["above", "string | null", "Summarize the pricing research for the team", "上方消息，传 null 改为标注当前输入框的底栏。"],
      ["mode", "string", "Auto", "工具栏模式名称。"],
      ...inspectProps(true),
    ],
  },
  {
    category: "Illustrations", slug: "kalos-voice-capture", href: "/visuals/voice-capture",
    english: "Voice Capture", title: "语音采集", component: "KalosVoiceCapture",
    description: "模拟听写时起伏的声波、录音计时与底部流光。仅作演示，不访问麦克风。",
    props: [
      ["playing", "boolean", "true", "播放或暂停声波、计时、录音指示灯与流光。"],
      ["start", "number", "7", "起始秒数，修改后从新时间开始计时。"],
      ...shared,
    ],
  },
  {
    category: "Illustrations", slug: "kalos-voice-orb", href: "/visuals/voice-orb",
    english: "Voice Orb", title: "语音球", component: "KalosVoiceOrb",
    description: "粒子球随待机、聆听、思考和说话状态变形。点击球体切换到下一状态，演示使用模拟音量。",
    props: [
      ["state", '"idle" | "listening" | "thinking" | "speaking"', "idle", "语音助手的当前状态。"],
      ["level", "number", "—", "聆听和说话时的音量，范围 0 到 1，省略时模拟音量。"],
      ["size", "number", "220", "画布边长，单位为像素。"],
      ["dots", "number", "520", "球体的粒子数量。"],
      ["accent", "string", "跟随主题", "活跃粒子和光晕的颜色，浅色为 #2f6bff，深色为 #6f9bff。"],
      ["label", "boolean | Partial<Record<VoiceOrbState, string>>", "true", "按状态替换文字，设为 false 隐藏。"],
      ["interactive", "boolean", "true", "鼠标靠近时粒子避让。"],
      ["onPress", "() => void", "—", "传入后球体可点击，也可按 Enter 或空格触发。"],
      ...shared,
    ],
  },
  {
    category: "Illustrations", slug: "kalos-logo-cluster", href: "/visuals/logo-cluster",
    english: "Logo Cluster", title: "品牌图标簇", component: "KalosLogoCluster",
    description: "七个品牌图标从中心依次弹出，沿顺时针方向旋转并保持直立。悬停时放大单个图标。",
    props: [
      ["label", "string", "七个品牌图标环绕 affectUI 标志旋转", "屏幕阅读器朗读的插图说明。"],
      ...shared,
    ],
  },
  {
    category: "Illustrations", slug: "kalos-enrichment-orbit", href: "/visuals/enrichment-orbit",
    english: "Enrichment Orbit", title: "数据环轨", component: "KalosEnrichmentOrbit",
    description: "两道流光沿内外环反向旋转，三个数据节点环绕 Grok 图标运行，始终保持直立。",
    props: [
      ["label", "string", "三个数据节点环绕 Grok 图标运行", "屏幕阅读器朗读的插图说明。"],
      ...shared,
    ],
  },
  {
    category: "Illustrations", slug: "kalos-layer-stack", href: "/visuals/layer-stack",
    english: "Layer Stack", title: "图层堆叠", component: "KalosLayerStack",
    description: "列表与等距图层同步切换。悬停或聚焦时暂停轮播，手动选择后保持选中。",
    props: [
      ["items", "LayerStackItem[]", "内置五层", "从上到下最多五项。每项包含 title，可选 hint 和 icon（bolt、database、plug、spark、pulse）。"],
      ["defaultIndex", "number", "0", "初始选中项的索引，从 0 开始。"],
      ["interval", "number", "2600", "自动切换间隔，单位为毫秒。设为 0 关闭轮播。"],
      ["onChange", "(index: number) => void", "—", "仅在手动选择时触发。"],
      ...shared,
    ],
  },
  {
    category: "Illustrations", slug: "kalos-template-reveal", href: "/visuals/template-reveal",
    english: "Template Reveal", title: "模版展演", component: "KalosTemplateReveal",
    description: "从品牌图标拉远至完整界面，切换模型用量、概览、工作流、运行详情和看板。",
    props: [
      ["children", "ReactNode", "内置五个界面", "自定义画面。用 data-reveal 标记 rail 侧栏、title 标题、rise 卡片或 after 收尾内容。"],
      ["focus", "{ x: number; y: number }", "{ x: 0, y: 0 }", "自定义画面的缩放中心，相对左上角的像素坐标。"],
      ["zoom", "number", "1.75", "自定义画面的初始缩放倍数。"],
      ["duration", "number", "2800", "入场时长，单位为毫秒。"],
      ["trigger", '"view" | "mount"', "view", "进入视口或挂载时播放。"],
      ["replayKey", "string | number", "—", "改变值重新播放。"],
      ["onDone", "() => void", "—", "入场结束时触发。"],
      ...shared,
    ],
  },
  {
    category: "Motion", slug: "kalos-iris-gradient", href: "/visuals/iris-gradient",
    english: "Iris Gradient", title: "鸢尾渐变", component: "KalosIrisGradient",
    description: "紫色与粉色光带在背景中循环流动，顶部逐渐淡出，可叠放标题或其他内容。",
    props: [
      ["children", "ReactNode", "—", "显示在渐变上方的内容。"],
      ["colors", "[string, string, string, string, string]", "—", "依次设置底色、浅色、中间色、深色和强调色，默认跟随主题。"],
      ["speed", "number", "20", "每轮动画的秒数，设为 0 时静止。"],
      ["fade", "number", "1", "顶部淡出强度，范围 0 到 1。"],
      ["intensity", "number", "0.75", "渐变颜色强度，范围 0 到 1。"],
      ...shared,
    ],
  },
  {
    category: "Motion", slug: "kalos-blur-crossfade", href: "/visuals/blur-crossfade",
    english: "Blur Crossfade", title: "模糊交替", component: "KalosBlurCrossfade",
    description: "切换内容时，旧内容模糊淡出，新内容逐渐清晰，容器平滑调整到新尺寸。",
    props: [
      ["id", "string | number", "必填", "当前内容的标识。标识改变时触发动效。"],
      ["children", "ReactNode", "必填", "当前内容。退出中的内容不接受交互，也不会被读屏软件朗读。"],
      ["duration", "number", "420", "切换时长（毫秒）。"],
      ["blur", "number", "10", "淡入起点和淡出终点的模糊半径（像素）。"],
      ["morph", '"height" | "both" | "none"', "height", "默认过渡高度。both 按内容宽高过渡，none 直接更新尺寸。"],
      ["as", '"div" | "span"', "div", "根元素和内容层标签。在按钮中使用 span。"],
      ...shared,
    ],
  },
  {
    category: "Motion", slug: "kalos-text-reveal", href: "/visuals/text-reveal",
    english: "Text Reveal", title: "文字渐显", component: "KalosTextReveal",
    description: "文字进入视口时逐词或逐字上移，从模糊渐变为清晰。",
    props: [
      ["text", "string", "必填", "要显示的完整文本。"],
      ["by", '"word" | "char"', "word", "按空白分词，或按字符播放。连续中文建议使用 char。"],
      ["as", '"p" | "h1" | "h2" | "h3" | "span"', "p", "渲染文本的 HTML 元素。"],
      ["delay", "number", "0", "首个词或字符开始前的等待时间（毫秒）。"],
      ["stagger", "number", "40", "相邻词或字符开始播放的间隔（毫秒）。"],
      ["duration", "number", "700", "单个词或字符的动画时长（毫秒）。"],
      ["once", "boolean", "true", "设为 false 时，完全离开视口后再次进入会重播。"],
      ...shared,
    ],
  },
  {
    category: "Motion", slug: "kalos-tilt-card", href: "/visuals/tilt-card",
    english: "Tilt Card", title: "倾斜卡片", component: "KalosTiltCard",
    description: "卡片随指针位置倾斜，柔光跟随移动，指针移出后卡片回弹复位。",
    props: [
      ["children", "ReactNode", "McLaren 联名卡", "替换卡面内容，卡片尺寸随内容变化。内部控件获得焦点时卡面上浮。"],
      ["maxTilt", "number", "10", "沿每个轴的最大倾斜角度（度）。触摸操作不触发倾斜。"],
      ["glare", "boolean", "true", "显示跟随指针的反光。"],
      ["scale", "number", "1.02", "悬停或内部控件聚焦时的缩放倍数。"],
      ["perspective", "number", "900", "透视距离（像素），数值越小，近大远小的效果越明显。"],
      ["className", "string", "—", "根元素类名，可通过 --ktc-radius 调整卡面圆角，默认 20px。"],
      shared[1],
    ],
  },
] as const;

export const visualGroups = [...new Set(visuals.map(item => item.category))].map(label => ({
  label,
  items: visuals
    .filter(item => item.category === label)
    .sort((a, b) => a.english.localeCompare(b.english, "en", { caseFirst: "upper" })),
}));
