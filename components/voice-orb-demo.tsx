"use client";

import { useEffect, useRef, useState } from "react";
import { KalosVoiceOrb } from "@/registry/kalos/kalos-voice-orb";
import "@fontsource/inter/latin-500.css";
import "./voice-orb-demo.css";

const states = ["idle", "listening", "thinking", "speaking"] as const;
const stateLabels = { idle: "待机", listening: "聆听", thinking: "思考", speaking: "说话" };
const durations = [2000, 3200, 2600, 3600];

function useOrbSequence(auto: boolean) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!auto) return;
    const timer = setTimeout(() => setIndex((index + 1) % states.length), durations[index]);
    return () => clearTimeout(timer);
  }, [auto, index]);
  return [index, setIndex] as const;
}

export function VoiceOrbPreview() {
  const preview = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useOrbSequence(visible);

  useEffect(() => {
    if (!preview.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      const inView = entry.intersectionRatio >= 0.5;
      setVisible(inView);
      if (!inView) setIndex(0);
    }, { threshold: 0.5 });
    observer.observe(preview.current);
    return () => observer.disconnect();
  }, [setIndex]);

  return (
    <div ref={preview}>
      <KalosVoiceOrb state={states[index]} label={false} />
    </div>
  );
}

export function VoiceOrbDemo({ height = "100%" }: { height?: number | string }) {
  const [auto, setAuto] = useState(true);
  const [index, setIndex] = useOrbSequence(auto);

  function select(position: number) {
    setAuto(false);
    setIndex(position);
  }

  return (
    <div className="kalos-voice-orb kvo-demo" style={{ height }}>
      <KalosVoiceOrb state={states[index]} onPress={() => select((index + 1) % states.length)} />
      <div className="kvo-states" role="radiogroup" aria-label="语音状态">
        {states.map((state, i) => (
          <button key={state} type="button" role="radio" aria-checked={index === i}
            tabIndex={index === i ? 0 : -1} onClick={() => select(i)}
            onKeyDown={event => {
              const step = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1
                : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
              if (!step) return;
              event.preventDefault();
              const next = (i + step + states.length) % states.length;
              select(next);
              event.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
            }}>
            {stateLabels[state]}
          </button>
        ))}
      </div>
    </div>
  );
}
