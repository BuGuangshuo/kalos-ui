"use client";

import "../surface.css";
import "./styles.css";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useInView } from "motion/react";
import {
  KalosModelPickerCrew,
  type PickerEffort,
} from "@/registry/kalos/kalos-model-picker-crew";

const models = [
  {
    id: "claude",
    name: "Claude Opus 5.5",
    description: "复杂推理",
    speed: 2,
    quality: 5,
    cost: 5,
    latencyMs: 2100,
    pricePerM: 25,
    icon: (
      <span style={{ display: "block", width: "14px", height: "14px", background: "#CF7152", mask: "url(/decision-card/claude.svg) center / contain no-repeat" }} />
    ),
  },
  {
    id: "gpt63",
    name: "GPT-6.3 Astra",
    description: "通用能力",
    speed: 4,
    quality: 4,
    cost: 3,
    latencyMs: 700,
    pricePerM: 10,
    icon: (
      <span style={{ display: "block", width: "14px", height: "14px", background: "currentColor", mask: "url(/decision-card/openai.svg) center / contain no-repeat" }} />
    ),
  },
  {
    id: "gemini",
    name: "Gemini 4 Neon",
    description: "多模态",
    speed: 3,
    quality: 4,
    cost: 4,
    latencyMs: 1100,
    pricePerM: 14,
    // eslint-disable-next-line @next/next/no-img-element
    icon: <img src="/decision-card/gemini.svg" alt="" style={{ width: "14px", height: "14px", objectFit: "contain" }} />,
  },
  {
    id: "auto",
    name: "Auto",
    description: "按消息选择",
    icon: (
      <svg viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 3Q8.5 7.5 13 8Q8.5 8.5 8 13Q7.5 8.5 3 8Q7.5 7.5 8 3" />
      </svg>
    ),
  },
];

export function ModelPickerCrewDemo() {
  const host = useRef<HTMLDivElement>(null);
  const visible = useInView(host);
  const [manual, takeOver] = useState(false);
  const [open, setOpen] = useState(true);
  const [value, choose] = useState("gpt63");
  const [preview, point] = useState<string | null>(null);
  const [thinking, think] = useState(false);
  const [effort, setEffort] = useState<PickerEffort>("medium");
  useEffect(() => {
    if (!visible || manual) return;
    const steps: [number, () => void][] = [
      [
        0,
        () => {
          setOpen(true);
          choose("gpt63");
          think(false);
          setEffort("medium");
          point(null);
        },
      ],

      [800, () => point("claude")],
      [3600, () => point("gemini")],
      [4800, () => point("claude")],
      [
        6050,
        () => {
          point(null);
          think(true);
        },
      ],
      [7500, () => setEffort("high")],
      [8900, () => point("claude")],
      [
        10000,
        () => {
          choose("claude");
          setOpen(false);
          point(null);
        },
      ],
    ];
    const play = () => steps.map(([ms, action]) => setTimeout(action, ms));
    let timers = play();
    const loop = setInterval(() => {
      timers = play();
    }, 13200);
    return () => {
      clearInterval(loop);
      timers.forEach(clearTimeout);
    };
  }, [visible, manual]);
  function stop() {
    takeOver(true);
    point(null);
  }
  return (
    <div
      className="kmp-demo"
      ref={host}
      onPointerDownCapture={stop}
      onFocusCapture={stop}
      onPointerMove={(e) => {
        if ((e.target as Element).closest(".kmp-menu")) stop();
      }}
    >
      <div className="kmp-composer">
        <div aria-hidden>有什么想问的？</div>
        <div className="kmp-toolbar">
          <KalosModelPickerCrew
            models={models}
            value={value}
            onChange={choose}
            open={open && (manual || visible)}
            onOpenChange={(next) => {
              stop();
              setOpen(next);
            }}
            previewId={preview}
            thinking={thinking}
            onThinkingChange={think}
            effort={effort}
            onEffortChange={setEffort}
          />
          <span aria-hidden>
            <ArrowUp size={16} />
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="kalos-demo-surface" data-component="kalos-model-picker-crew">
      <ModelPickerCrewDemo />
    </div>
  );
}
