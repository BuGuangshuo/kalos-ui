"use client";

import { useEffect, useState } from "react";
import { ManualSource, SourceTreeViewer } from "@/components/source-tree-viewer";
import { templateSourceFile } from "@/lib/template-source";
import type { TemplateFile } from "./dashboard-source";

type SourceBundle = { files: TemplateFile[]; dependencies?: string[]; devDependencies?: string[] };

async function loadPageFiles(href: string, signal: AbortSignal, registry: boolean): Promise<SourceBundle> {
  const response = await fetch(href, { cache: "no-cache", signal });
  if (!response.ok) throw new Error("源码暂时无法加载");
  if (registry) {
    const item: {
      files: { target: string; content: string }[];
      dependencies?: string[];
      devDependencies?: string[];
    } = await response.json();
    return { files: item.files.map(templateSourceFile), dependencies: item.dependencies, devDependencies: item.devDependencies };
  }
  const files: TemplateFile[] = await response.json();
  if (!files.length) throw new Error("当前页面没有源码文件");
  return { files };
}

export default function TemplateSourceViewer({ href, defaultPath, visible, registry = false }: {
  href: string; defaultPath: string; visible: boolean; registry?: boolean;
}) {
  const [source, setSource] = useState<SourceBundle>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    loadPageFiles(href, controller.signal, registry).then(
      result => { if (!controller.signal.aborted) setSource(result); },
      () => {
        if (!controller.signal.aborted) {
          setSource(undefined);
          setFailed(true);
        }
      },
    );
    return () => controller.abort();
  }, [href, attempt, visible, registry]);

  if (source) {
    return registry
      ? <ManualSource {...source} defaultPath={defaultPath} label="模版源文件" />
      : <SourceTreeViewer files={source.files} defaultPath={defaultPath} label="模版源文件" />;
  }
  return <div className="grid h-[clamp(30rem,68dvh,46rem)] place-content-center gap-2 rounded-xl border border-border bg-card text-center text-[13px] text-muted-foreground">
    <span role="status">{failed ? "源码暂时无法加载" : "正在加载源码…"}</span>
    {failed && <button type="button" className="rounded-md px-2 py-1 text-foreground hover:bg-muted focus-visible:outline-2" onClick={() => {
      setFailed(false);
      setAttempt(value => value + 1);
    }}>重新加载</button>}
  </div>;
}
