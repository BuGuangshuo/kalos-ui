"use client";

import "../surface.css";
import "./styles.css";

import * as React from "react";
import { useState, useEffect, useRef, useCallback } from "react";
import { RotateCcw } from "lucide-react";
import { KalosFileDiff } from "@/registry/kalos/kalos-file-diff";
import type { KalosFileDiffLine } from "@/registry/kalos/kalos-file-diff";

const ALL_LINES: KalosFileDiffLine[] = [
  { id: "1", type: "context", oldLine: 18, newLine: 18, content: "  export async function runTask() {" },
  { id: "2", type: "removed", oldLine: 19,              content: "    return execute(task);" },
  { id: "3", type: "added",               newLine: 19,  content: "    const result = await execute(task);" },
  { id: "4", type: "added",               newLine: 20,  content: "    return normalize(result);" },
  { id: "5", type: "context", oldLine: 20, newLine: 21, content: "  }" },
];

const COPY_TEXT = ALL_LINES.map(l => l.content).join("\n");
const LINE_INTERVAL = 200;
const COMPLETE_DELAY = 400;

function FileDiffRun({ onDone }: { onDone?: () => void }) {
  const [visibleLines, setVisibleLines] = useState<KalosFileDiffLine[]>([]);
  const [status, setStatus] = useState<"streaming" | "complete">("streaming");
  const doneRef = useRef(false);

  useEffect(() => {
    doneRef.current = false;

    React.startTransition(() => {
      setVisibleLines([]);
      setStatus("streaming");
    });

    let completion: ReturnType<typeof setTimeout> | undefined;
    let idx = 0;
    const timer = setInterval(() => {
      if (doneRef.current) return;
      idx++;
      React.startTransition(() => {
        setVisibleLines(ALL_LINES.slice(0, idx));
      });
      if (idx >= ALL_LINES.length) {
        clearInterval(timer);
        completion = setTimeout(() => {
          if (!doneRef.current) {
            React.startTransition(() => {
              setStatus("complete");
            });
            onDone?.();
          }
        }, COMPLETE_DELAY);
      }
    }, LINE_INTERVAL);

    return () => {
      doneRef.current = true;
      clearTimeout(completion);
      clearInterval(timer);
    };
  }, [onDone]);

  return (
    <KalosFileDiff
      file="src/runner.ts"
      lines={visibleLines}
      status={status}
      defaultOpen
      collapseOnComplete={false}
      maxHeight={160}
      language="typescript"
      copyText={COPY_TEXT}
    />
  );
}

export function FileDiffDemo() {
  const [key, setKey] = useState(0);

  const replay = useCallback(() => setKey(k => k + 1), []);

  return (
    <div className="file-diff-demo" style={{ position: "relative", width: "100%" }}>
      <FileDiffRun key={key} />
      <button
        type="button"
        onClick={replay}
        className="file-diff-demo__replay"
        aria-label="重新播放"
      >
        <RotateCcw aria-hidden="true" />
        重新播放
      </button>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-file-diff">
      <FileDiffDemo />
    </div>
  );
}
