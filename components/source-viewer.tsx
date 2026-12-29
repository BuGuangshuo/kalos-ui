"use client";

import { useEffect, useState } from "react";
import { ManualSource, SourceTreeViewer, type SourceFile } from "@/components/source-tree-viewer";
import { templateSourceFile } from "@/lib/template-source";

type SourceBundle = { files: SourceFile[]; dependencies?: string[]; devDependencies?: string[] };

async function loadPageFiles(href: string, registry: boolean, signal?: AbortSignal): Promise<SourceBundle> {
  const response = await fetch(href, { cache: "no-cache", signal });
  if (!response.ok) throw new Error("源码暂时无法加载");
  if (registry) {
    const item: {
      files: { target: string; content: string }[];
      dependencies?: string[];
      devDependencies?: string[];
    } = await response.json();
    if (!item.files.length) throw new Error("当前条目没有源码文件");
    return { files: item.files.map(templateSourceFile), dependencies: item.dependencies, devDependencies: item.devDependencies };
  }
  const files: SourceFile[] = await response.json();
  if (!files.length) throw new Error("当前页面没有源码文件");
  return { files };
}

export async function copyRegistrySource(href: string) {
  const { files } = await loadPageFiles(href, true);
  return files.map(({ path, content }) => {
    const format = path.split(".").at(-1) ?? "";
    return [path, "```" + format, content.trimEnd(), "```"].join("\n");
  }).join("\n\n");
}

export default function SourceViewer({ href, defaultPath, visible = true, registry = false, manual = registry, label = "模版源文件" }: {
  href: string; defaultPath: string; visible?: boolean; registry?: boolean; manual?: boolean; label?: string;
}) {
  const [source, setSource] = useState<SourceBundle>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    loadPageFiles(href, registry, controller.signal).then(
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
    return manual
      ? <ManualSource {...source} defaultPath={defaultPath} label={label} />
      : <SourceTreeViewer files={source.files} defaultPath={defaultPath} label={label} />;
  }
  return <div className="grid h-[clamp(30rem,68dvh,46rem)] place-content-center gap-2 rounded-xl border border-border bg-card text-center text-[13px] text-muted-foreground">
    <span role="status">{failed ? "源码暂时无法加载" : "正在加载源码…"}</span>
    {failed && <button type="button" className="rounded-md px-2 py-1 text-foreground hover:bg-muted focus-visible:outline-2" onClick={() => {
      setFailed(false);
      setAttempt(value => value + 1);
    }}>重新加载</button>}
  </div>;
}
