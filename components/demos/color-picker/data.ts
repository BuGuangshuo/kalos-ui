export const colorPickerPresets = [
  { value: "#0190fe", label: "蓝色" },
  { value: "#10b6d8", label: "青色" },
  { value: "#13a89e", label: "蓝绿色" },
  { value: "#58ba7c", label: "绿色" },
  { value: "#e6aa13", label: "琥珀色" },
  { value: "#ef842c", label: "橙色" },
  { value: "#e74b93", label: "粉色" },
  { value: "#a651f0", label: "紫色" },
] as const;

export const colorPickerVariants = [
  { variant: "alpha", title: "透明度" },
  { variant: "panel", title: "内嵌面板" },
] as const;

export type ColorPickerVariant = typeof colorPickerVariants[number]["variant"];
