"use client";

import { useMemo } from "react";
import { ManualSource, SourceTreeViewer } from "@/components/source-tree-viewer";
import { templateSourceFile } from "@/lib/template-source";

export type BlockRegistrySource = {
  files: { path: string; target: string; content: string }[];
  dependencies?: string[];
};

export function blockSourceText(source: BlockRegistrySource) {
  return source.files.map(templateSourceFile).map(file => {
    const format = file.path.split(".").at(-1) ?? "";
    return [file.path, "```" + format, file.content.trimEnd(), "```"].join("\n");
  }).join("\n\n");
}

export function BlockSource({ source, manual = false }: { source: BlockRegistrySource; manual?: boolean }) {
  const files = useMemo(() => source.files.map(templateSourceFile), [source]);
  const defaultPath = files[0].path;
  return manual
    ? <ManualSource files={files} defaultPath={defaultPath} label="Block 源文件" dependencies={source.dependencies} />
    : <SourceTreeViewer files={files} defaultPath={defaultPath} label="Block 源文件" />;
}
