export const toastExampleVariants = [
  { variant: "types", title: "提示类型" },
  { variant: "action", title: "操作按钮" },
  { variant: "stack", title: "堆叠" },
] as const;

export type ToastExampleVariant = "default" | typeof toastExampleVariants[number]["variant"];
