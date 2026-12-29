"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { demoFrame, demoModels, demoTools, demoTransit, runTook } from "@/registry/kalos/blocks/agent-overview/demo";
import { KalosAgentOverview } from "@/registry/kalos/blocks/agent-overview/component";

const frameWidth = 1012;
const open = () => {};

export default function KalosAgentOverviewPreview() {
  const stage = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const [beat, setBeat] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [slot, setSlot] = useState<[number, number]>([540, 600]);

  useLayoutEffect(() => {
    const element = stage.current;
    if (!element) return;
    const resize = () => {
      const width = element.clientWidth;
      setZoom(width < 760 ? null : Math.min(0.86, (width - 120) / frameWidth));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const started = performance.now();
    const clock = setInterval(() => setElapsed(performance.now() - started), 200);
    const pulse = setInterval(() => setBeat((value) => value + 1), 700);
    return () => {
      clearInterval(clock);
      clearInterval(pulse);
    };
  }, []);

  const frame = demoFrame(beat);
  const run = demoTransit(elapsed);

  return (
    <div ref={stage} className="kao-preview" data-wide={zoom !== null}>
      <div className="kao-preview-frame" style={zoom === null ? undefined : { width: frameWidth, zoom }}>
        <KalosAgentOverview
          activity={{ title: "Tool calls", tools: demoTools, days: frame.days, onAction: open }}
          timeSplit={{ title: "Time this week", slices: frame.slices, live: frame.live, onAction: open }}
          budget={{ title: "Tokens per run", runs: frame.runs, limit: 250_000, models: demoModels, onAction: open }}
          latency={{ title: "Response time", points: frame.points, target: 2500, onAction: open }}
          transit={{
            title: "Customer migration",
            from: { code: "Postgres", label: "prod-eu-1" },
            to: { code: "Supabase", label: "eu-central-1" },
            progress: run.progress,
            eta: runTook * (1 - run.progress),
            took: runTook,
            status: run.done ? "done" : "running",
            agent: { id: "migrator", name: "Migrator" },
            onAction: open,
          }}
          window={{
            title: "Next run",
            range: [510, 690],
            start: slot[0],
            end: slot[1],
            now: run.now,
            onChange: (start, end) => setSlot([start, end]),
            agent: { id: "indexer", name: "Indexer" },
            label: "Reindex search",
            onAction: open,
          }}
        />
      </div>
    </div>
  );
}
