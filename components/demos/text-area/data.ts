export const textAreaContext = "这份文档整理了组件的排版、图标与交互规范。\n审阅时请重点检查字段标签、错误反馈与键盘操作。\n修改意见请填写在下方备注中。";

export const textAreaLongContent = "文档修订记录\n一、排版规范\n统一正文与字段标签的字号。\n二、图标规范\n图标与文字首行垂直居中。\n三、表单状态\n补充必填、禁用与错误反馈。\n四、交互检查\n核对焦点顺序与快捷键。\n五、发布准备\n整理变更记录与使用示例。";

export const textAreaExampleVariants = [
  { variant: "states", title: "禁用、只读与错误" },
  { variant: "max-height", title: "最大高度" },
] as const;
export type TextAreaExampleVariant = "default" | typeof textAreaExampleVariants[number]["variant"];
