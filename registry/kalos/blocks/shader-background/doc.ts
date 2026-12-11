export const blockDoc = {
  slug: "shader-background",
  english: "Shader Background",
  title: "着色器背景",
  description: "21 种 WebGL 着色器背景，每种带独立颜色与动画参数，Tab 条切换变体并自动轮播，悬停或聚焦时暂停，系统减少动效时冻结动画。",
  usage: `import { KalosShaderBackgroundGallery, KalosShaderBackground } from "@/components/blocks/shader-background";

// Tab 切换画廊（含自动轮播）
export function ShaderDemo() {
  return <KalosShaderBackgroundGallery />;
}

// 单一着色器用法
export function MeshBackground() {
  return (
    <div className="relative h-80 w-full overflow-hidden rounded-2xl">
      <KalosShaderBackground
        variant="mesh-gradient"
        colors={["#e0eaff", "#241d9a", "#f75092", "#9f50d3"]}
        distortion={0.8}
        swirl={0.3}
        speed={0.4}
        className="absolute inset-0"
      />
    </div>
  );
}`,
  props: [
    ["variant", "ShaderVariant", "必填", "着色器类型，共 21 种：mesh-gradient、grain-gradient、dot-grid、dot-orbit、warp、waves、water、voronoi、swirl、smoke-ring、static-radial-gradient、neuro-noise、metaballs、god-rays、spiral、dithering、pulsing-border、color-panels、static-mesh-gradient、simplex-noise、perlin-noise。"],
    ["speed", "number", "—", "全局动画速度系数。系统开启减少动效时自动设为 0，对无 speed prop 的静态变体无效。"],
    ["className", "string", "—", "附加到根元素的类名，内部已添加 h-full w-full。"],
    ["...rest", "变体专属 Props", "—", "其余 Props 直接透传到底层着色器，如 colors、colorBack、distortion、swirl 等，以各变体实际支持的属性为准。"],
  ] as const,
  galleryProps: [
    ["variants", "ShaderVariant[]", "全部 21 种", "要在画廊中展示的着色器变体列表，按传入顺序排列于 Tab 条。"],
    ["autoplayMs", "number", "2400", "每次自动切换的间隔毫秒数，悬停时暂停。"],
    ["className", "string", "—", "附加到画廊根元素的类名。"],
  ] as const,
  keyboard: [
    ["Tab / Shift+Tab", "在各 Tab 按钮之间移动焦点，当前列自动暂停。"],
    ["Enter / Space", "选中当前聚焦的 Tab 变体。"],
    ["Blur / 失焦", "恢复自动轮播。"],
  ] as const,
} as const;

