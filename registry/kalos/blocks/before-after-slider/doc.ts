export const blockDoc = {
  slug: "before-after-slider",
  english: "Before After Slider",
  title: "对比滑块",
  description: "拖动分隔线对比两张图片的前后效果，支持拖拽手势、点击定位、键盘操作、弯曲动效、自动提示和深浅色主题。",
  usage: `import { KalosBeforeAfterSlider } from "@/components/blocks/before-after-slider";

export function PhotoComparison() {
  return (
    <KalosBeforeAfterSlider
      before={<img src="/before.jpg" alt="修图前" draggable={false} />}
      after={<img src="/after.jpg" alt="修图后" draggable={false} />}
      defaultValue={50}
    />
  );
}`,
  props: [
    ["before", "ReactNode", "必填", "分隔线左侧（前）的内容，通常为 img 或 video 元素。"],
    ["after", "ReactNode", "必填", "分隔线右侧（后）的内容。"],
    ["value", "number", "—", "受控的分隔线位置，取值 0–100。"],
    ["defaultValue", "number", "50", "非受控初始位置。"],
    ["onValueChange", "(value: number) => void", "—", "位置变化时的回调。"],
    ["showLabels", "boolean", "true", "是否展示 Before / After 标签胶囊。"],
    ["hint", "boolean", "true", "滚动进入视口后自动播放一次提示动效。"],
    ["disabled", "boolean", "false", "禁用拖拽和键盘交互，同时降低透明度。"],
    ["labels.label", "string", '"Before and after comparison"', "滑块的可访问名称。"],
    ["labels.before", "string", '"Before"', "左侧标签文字。"],
    ["labels.after", "string", '"After"', "右侧标签文字。"],
    ["labels.valueText", "(v: number) => string", '"{v}% before"', "滑块当前值的播报文字。"],
    ["className", "string", "—", "附加到根元素的类名，可用于控制宽度和宽高比。"],
    ["appearance", '"clean" | "classic"', '"clean"', "外观风格，影响圆角和阴影。"],
  ],
  keyboard: [
    ["← / →", "向左或向右移动分隔线 1%。"],
    ["Shift + ← / →", "每次移动 10%。"],
    ["Page Up / Page Down", "向左或向右移动 10%。"],
    ["Home", "移到最左侧（0%）。"],
    ["End", "移到最右侧（100%）。"],
  ],
} as const;
