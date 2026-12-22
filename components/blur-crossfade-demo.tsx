"use client";

import { useEffect, useState } from "react";
import { KalosBlurCrossfade } from "@/registry/kalos/kalos-blur-crossfade";
import "./blur-crossfade-demo.css";

const notes = [
  ["新增", "深色模式已向所有用户开放。"],
  ["优化", "搜索范围已扩展到评论和附件。输入关键词时，搜索结果会实时更新，无需等待整个页面加载完毕就能打开匹配的内容。"],
  ["修复", "修复了隐藏部分字段后，导出文件中的列顺序发生变化的问题。"],
] as const;

export function BlurCrossfadeDemo({ height }: { height?: number }) {
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [tag, message] = notes[step];

  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus(status === "busy" ? "done" : "idle"), status === "busy" ? 1500 : 2100);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <div className="kalos-blur-crossfade kbc-demo" style={{ height }}>
      <div className="kbc-card">
        <div className="kbc-header">
          <div className="kbc-meta">
            <strong>版本 2.4</strong>
            <span>3 项更新 · 草稿</span>
          </div>
          <button type="button" className="kbc-publish" data-status={status} aria-live="polite"
            aria-disabled={status !== "idle"} aria-busy={status === "busy"}
            onClick={() => { if (status === "idle") setStatus("busy"); }}>
            <KalosBlurCrossfade id={status} as="span" morph="both" duration={380} blur={6}>
              <span className="kbc-action">
                {status === "busy" && <span className="kbc-loader" aria-hidden="true" />}
                {status === "done" && (
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="m3 7 2.7 2.7L11 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {status === "idle" ? "发布" : status === "busy" ? "发布中…" : "已发布"}
              </span>
            </KalosBlurCrossfade>
          </button>
        </div>
        <div className="kbc-panel" aria-live="polite">
          <KalosBlurCrossfade id={step}>
            <div className="kbc-note">
              <span data-tag={tag}>{tag}</span>
              <span>{message}</span>
            </div>
          </KalosBlurCrossfade>
        </div>
        <div className="kbc-footer">
          <div className="kbc-dots" aria-hidden="true">
            {notes.map(([name], index) => <i key={name} data-active={step === index} />)}
          </div>
          <button type="button" onClick={() => setStep(i => (i + 1) % notes.length)}>下一条</button>
        </div>
      </div>
    </div>
  );
}
