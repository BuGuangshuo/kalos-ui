import type { ReactNode } from "react";
import { Braces, File, FileCode2, FileJson2, FileText, Palette } from "lucide-react";

/** 按文件后缀返回对应类型的图标；无法识别时使用通用文件图标。 */
export function fileTypeIcon(name: string): ReactNode {
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  switch (extension) {
    case "tsx":
    case "jsx":
      return <Braces className="size-4 text-sky-500" />;
    case "ts":
    case "js":
    case "mjs":
    case "cjs":
      return <FileCode2 className="size-4 text-sky-500" />;
    case "css":
    case "scss":
    case "sass":
    case "less":
      return <Palette className="size-4 text-pink-500" />;
    case "json":
    case "jsonc":
      return <FileJson2 className="size-4 text-amber-500" />;
    case "md":
    case "mdx":
    case "txt":
      return <FileText className="size-4" />;
    default:
      return <File className="size-4" />;
  }
}
