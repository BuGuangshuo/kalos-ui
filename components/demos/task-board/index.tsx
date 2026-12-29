"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { KalosTaskBoard, type KalosTaskBoardProps } from "@/registry/kalos/blocks/task-board/component";

export default function KalosTaskBoardPreview({ appearance = "clean" }: Pick<KalosTaskBoardProps, "appearance">) {
  const frame = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    const resize = () => {
      const width = element.clientWidth;
      setZoom(width < 760 ? null : Math.min((width - 120) / 1240, 0.8));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="ktb-preview" ref={frame} data-wide={zoom !== null}>
      <div className="ktb-preview-frame" style={zoom === null ? undefined : { zoom }}>
        <KalosTaskBoard appearance={appearance} />
      </div>
    </div>
  );
}
