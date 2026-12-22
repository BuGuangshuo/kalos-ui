"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { KalosAgentMode } from "@/registry/kalos/kalos-agent-mode";

export function AgentModePreview({ style }: { style?: CSSProperties }) {
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!preview.current) return;
    let timer: number;
    function play(enabled: boolean) {
      setActive(enabled);
      timer = window.setTimeout(() => play(!enabled), enabled ? 3200 : 1800);
    }
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.intersectionRatio >= 0.5) play(false);
      else setActive(false);
    }, { threshold: 0.5 });
    observer.observe(preview.current);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div ref={preview} className="h-full">
      <KalosAgentMode active={active} style={style} />
    </div>
  );
}
