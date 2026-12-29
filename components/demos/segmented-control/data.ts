export const segmentedExampleVariants = [
  { variant: "pill", title: "胶囊" },
  { variant: "sizes", title: "尺寸" },
  { variant: "icons", title: "图标选项" },
  { variant: "full-width", title: "等宽与禁用选项" },
] as const;
export type SegmentedExampleVariant =
  "default" | (typeof segmentedExampleVariants)[number]["variant"];
