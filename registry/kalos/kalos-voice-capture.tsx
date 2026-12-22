"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-voice-capture-styles";

type VoiceCaptureProps = {
  playing?: boolean;
  start?: number;
  className?: string;
  style?: CSSProperties;
};

// Peak heights in CSS pixels. Silent intervals stay at the baseline.
const peaks = [
  0, 10, 0, 17, 8, 22, 0, 0, 0, 8, 13, 17, 10, 25, 17, 8, 0, 0, 0, 0,
  13, 22, 30, 22, 13, 28, 18, 8, 0, 0, 0, 10, 17, 10, 22, 13, 0, 0, 0, 0,
  0, 8, 18, 25, 34, 22, 17, 10, 18, 13, 0, 0, 0, 8, 13, 8, 0, 0,
  10, 20, 17, 25, 18, 10, 0, 0, 0, 0,
];

function timestamp(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

export function KalosVoiceCapture({
  playing = true, start = 7, className = "", style,
}: VoiceCaptureProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const timer = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const initial = Number.isFinite(start) ? Math.max(0, Math.floor(start)) : 7;

  useEffect(() => {
    elapsed.current = 0;
  }, [initial]);

  useEffect(() => {
    const surface = canvas.current;
    const clock = timer.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !ctx || !clock) return;

    const origin = performance.now() - elapsed.current;
    let frame = 0;
    let previous = -1;
    const colors = getComputedStyle(surface);

    function draw() {
      if (!surface || !ctx || !clock) return;
      if (playing) elapsed.current = performance.now() - origin;
      const time = elapsed.current / 1000;
      const seconds = initial + Math.floor(time);
      if (seconds !== previous) {
        clock.textContent = timestamp(seconds);
        previous = seconds;
      }

      const bounds = surface.getBoundingClientRect();
      const width = Math.round(bounds.width * devicePixelRatio);
      const height = Math.round(bounds.height * devicePixelRatio);
      if (surface.width !== width) surface.width = width;
      if (surface.height !== height) surface.height = height;
      const scale = height / 80;
      const thickness = Math.max(1, Math.round(1.6 * scale));
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = colors.color;
      ctx.beginPath();
      peaks.forEach((peak, i) => {
        const phase = i * 2.4;
        const volume = 0.64 + 0.24 * Math.sin(time * 8 + phase)
          + 0.12 * Math.sin(time * 13.5 + i * 0.7);
        const size = Math.max(thickness, 2 * Math.round(peak * volume * scale / 2));
        const x = Math.round((21 + i * 5) * scale - thickness / 2);
        ctx.roundRect(x, Math.round((height - size) / 2), thickness, size, thickness / 2);
      });
      ctx.fill();
      if (playing) frame = requestAnimationFrame(draw);
    }

    draw();
    // A paused canvas still needs repainting on theme and size changes.
    if (!playing) {
      const resize = new ResizeObserver(draw);
      resize.observe(surface);
      const theme = new MutationObserver(draw);
      for (let node: HTMLElement | null = surface; node; node = node.parentElement) {
        theme.observe(node, { attributeFilter: ["class", "data-theme", "style"] });
      }
      return () => {
        resize.disconnect();
        theme.disconnect();
      };
    }
    return () => cancelAnimationFrame(frame);
  }, [initial, playing]);

  return (
    <div className={`kalos-voice-capture ${className}`} style={style} aria-hidden="true" data-playing={playing}>
      <style href={styleHref} precedence="kalos">{styleText}</style>
      <div className="kvc-scene">
        <div className="kvc-halo" />
        <div className="kvc-panel">
          <canvas ref={canvas} />
          <div className="kvc-footer">
            <span className="kvc-time"><span ref={timer}>{timestamp(initial)}</span></span>
            <span className="kvc-divider" />
            <span>完成 <kbd>⌥</kbd><kbd>空格</kbd></span>
            <span className="kvc-cancel">取消 <kbd>Esc</kbd></span>
          </div>
        </div>
      </div>
    </div>
  );
}
