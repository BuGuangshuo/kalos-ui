"use client";

import { useLayoutEffect, useRef, type Ref } from "react";
import "@/components/block-details.css";
import "./template-preview.css";

const desktopWidth = 1440;
const previewScale = 2 / 3;

export function TemplatePreviewFrame({ name, previewHref, frameRef, loading }: {
  name: string;
  previewHref: string;
  frameRef?: Ref<HTMLIFrameElement>;
  loading?: "lazy" | "eager";
}) {
  const stageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    function resize(width: number) {
      if (width > 0) {
        stage?.style.setProperty("--template-preview-scale", String(Math.min(previewScale, width / desktopWidth)));
      }
    }

    resize(stage.clientWidth);
    const sizes = new ResizeObserver(([entry]) => resize(entry.contentRect.width));
    sizes.observe(stage);
    return () => sizes.disconnect();
  }, []);

  return <div ref={stageRef} className="block-stage template-preview-stage" role="region" aria-label={`${name} 模版预览`}>
    <div className="template-preview-viewport">
      <iframe ref={frameRef} src={previewHref} loading={loading} title={`${name} 交互预览`} className="block size-full border-0" />
    </div>
  </div>;
}
