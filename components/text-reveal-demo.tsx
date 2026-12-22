"use client";

import { useState } from "react";
import { KalosTextReveal } from "@/registry/kalos/kalos-text-reveal";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "./text-reveal-demo.css";

export function TextRevealDemo({ compact = false, height }: { compact?: boolean; height?: number }) {
  const [revision, replay] = useState(0);
  return (
    <div className="kalos-text-reveal ktr-demo" data-compact={compact || undefined} style={{ height }}>
      <div className="ktr-copy" key={revision}>
        <KalosTextReveal as="h2" text="Words that arrive one at a time." />
        <KalosTextReveal
          text="Each word fades in out of a soft blur and rises into place, so a sentence reads like it is being spoken."
          delay={260}
          stagger={22}
        />
      </div>
      {!compact && <button type="button" onClick={() => replay(value => value + 1)}>Replay</button>}
    </div>
  );
}
