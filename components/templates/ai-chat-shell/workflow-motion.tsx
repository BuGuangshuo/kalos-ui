import type { CSSProperties } from "react";
import "./workflow-motion.css";

export function stepDelay(entering: boolean, index: number) {
  return entering ? 500 : index === 0 ? 1440 : 1500;
}

type OutlineProps = { width: number; height: number; radius: number; horizontal?: boolean };

export function RunningOutline({ width: w, height: h, radius: r, horizontal }: OutlineProps) {
  // Start and finish at the outgoing port, on the right or bottom edge.
  const corner = `A${r} ${r} 0 0 1`;
  const bottomRight = `V${h - r} ${corner} ${w - r} ${h}`;
  const orbit = (horizontal ? `M${w} ${h / 2} ${bottomRight}` : `M${w / 2} ${h}`)
    + ` H${r} ${corner} 0 ${h - r} V${r} ${corner} ${r} 0 H${w - r} ${corner} ${w} ${r} `
    + (horizontal ? "Z" : bottomRight + " Z");
  const segments = [0.22, 0.14, 0.06].map(length => (
    <path key={length} d={orbit} pathLength="1" strokeDasharray={`${length} ${1 - length}`}
      style={{ "--wf-half": length / 2 } as CSSProperties} />
  ));
  return <svg width={w} height={h} className="wf-running" aria-hidden="true">
    <g className="wf-glow">{segments}</g>
    {segments}
  </svg>;
}
