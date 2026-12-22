"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { styleHref, styleText } from "@/components/ui/kalos-voice-orb-styles";

const labels = {
  idle: "点击说话",
  listening: "正在聆听",
  thinking: "正在思考",
  speaking: "正在说话",
};
export type VoiceOrbState = keyof typeof labels;

type VoiceOrbProps = {
  state?: VoiceOrbState;
  level?: number;
  size?: number;
  dots?: number;
  accent?: string;
  label?: boolean | Partial<Record<VoiceOrbState, string>>;
  interactive?: boolean;
  onPress?: () => void;
  className?: string;
  style?: CSSProperties;
};

const tau = Math.PI * 2;
const mix = (from: number, to: number, weight: number) => from + (to - from) * weight;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

function sphere(count: number) {
  // Fibonacci latitudes keep the spacing even, including at the poles.
  return Array.from({ length: count }, (_, index) => {
    const y = 1 - 2 * index / Math.max(1, count - 1);
    const angle = index * Math.PI * (3 - Math.sqrt(5));
    return { y, angle, radius: Math.sqrt(1 - y * y) };
  });
}

export function KalosVoiceOrb({
  state = "idle", level, size = 220, dots = 520, accent = "var(--kvo-blue)",
  label = true, interactive = true, onPress, className = "", style,
}: VoiceOrbProps) {
  const isButton = Boolean(onPress);
  const canvas = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ state, level, interactive });
  useEffect(() => {
    settings.current = { state, level, interactive };
  }, [state, level, interactive]);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    const points = sphere(Math.max(1, Math.floor(dots)));
    const pointer = { x: 0, y: 0, strength: 0, inside: false };
    function move(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const rect = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - .5) * 220;
      pointer.y = ((event.clientY - rect.top) / rect.height - .5) * 220;
      pointer.inside = true;
    }
    function leave() { pointer.inside = false; }
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);

    let frame = 0, previous = 0, time = 0, rotation = 0, volume = 0;
    let ring = Number(settings.current.state === "thinking");
    let listen = Number(settings.current.state === "listening");
    let speak = Number(settings.current.state === "speaking");
    const rootStyle = getComputedStyle(element.parentElement!);
    const canvasStyle = getComputedStyle(element);

    // Resolve CSS colors through the canvas, including custom properties and oklch.
    const rgb = (color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data.slice(0, 3);
    };
    let lastInk = "", lastBlue = "";
    let palette: string[] = [];
    function draw(now: number) {
      if (!element || !ctx) return;
      const dt = Math.min(.05, (now - previous) / 1000);
      previous = now;
      time += dt;
      const { state, level, interactive } = settings.current;
      const ease = 1 - Math.exp(-dt * 7);
      ring = mix(ring, Number(state === "thinking"), ease);
      listen = mix(listen, Number(state === "listening"), ease);
      speak = mix(speak, Number(state === "speaking"), ease);
      pointer.strength = mix(pointer.strength, Number(interactive && pointer.inside), 1 - Math.exp(-dt * 14));
      const rhythm = .48 + .26 * Math.sin(time * 4.2) + .19 * Math.sin(time * 8.7) + .11 * Math.cos(time * 14);
      volume = mix(volume, clamp(level ?? rhythm), 1 - Math.exp(-dt * 15));
      rotation += dt * (.22 + .15 * listen + .2 * speak + .65 * ring);

      const pixels = Math.max(1, Math.round(size * window.devicePixelRatio));
      if (element.width !== pixels || element.height !== pixels) {
        element.width = element.height = pixels;
      }
      ctx.resetTransform();
      ctx.globalAlpha = 1;
      if (lastInk !== rootStyle.color || lastBlue !== canvasStyle.color) {
        lastInk = rootStyle.color;
        lastBlue = canvasStyle.color;
        const ink = rgb(lastInk);
        const blue = rgb(lastBlue);
        palette = Array.from({ length: 256 }, (_, index) => {
          const channels = ink.map((channel, i) => mix(channel, blue[i], index / 255));
          return `rgb(${channels.join(",")})`;
        });
      }
      ctx.clearRect(0, 0, pixels, pixels);
      ctx.setTransform(pixels / 220, 0, 0, pixels / 220, pixels / 2, pixels / 2);
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 109);
      glow.addColorStop(0, lastBlue);
      glow.addColorStop(1, "transparent");
      ctx.globalAlpha = .055 * ring + (.035 + volume * .09) * (listen + speak);
      ctx.fillStyle = glow;
      ctx.fillRect(-110, -110, 220, 220);

      const base = 71 + 1.6 * Math.sin(time * 1.7);
      const tilt = mix(.39 + .04 * Math.sin(time * .65), .89, ring);
      const cos = Math.cos(tilt), sin = Math.sin(tilt);
      for (const point of points) {
        const angle = point.angle + rotation;
        const side = Math.sin(angle), front = Math.cos(angle);
        const wave = Math.sin(9 * point.y - time * 6 + side * .65);
        const pulse = Math.pow(Math.abs(Math.cos(angle - time * 1.6 + point.y * .55)), 6);
        const energy = clamp(volume * (listen * pulse * 1.35 + speak * (.95 + wave * .75)));
        const radius = base + listen * pulse * volume * 12 + speak * volume * wave * 15;
        // Pull each latitude onto the same cylinder, preserving the spiral.
        const ripple = ring > .001 ? Math.sin(angle * 9 + point.y * 3 - time * 4) : 0;
        const width = mix(point.radius * radius, 72 + 1.8 * ripple, ring);
        const height = mix(point.y * radius, 14.5 * point.y + ripple, ring);
        const depth = height * sin + width * front * cos;
        const perspective = 1 / (1 - depth / 273);
        let x = width * side * perspective;
        let y = (height * cos - width * front * sin) * perspective;
        const dx = x - pointer.x, dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const push = pointer.strength * Math.max(0, 1 - distance / 44) ** 2 * 17 / Math.max(1, distance);
        x += dx * push;
        y += dy * push;
        const trail = Math.pow((1 + Math.cos(angle - time * 3.6)) / 2, 14);
        const tint = mix(energy, trail, ring);
        const z = depth / 71;
        const dot = (1.28 + .7 * z + energy * 1.15) * mix(1, .96 + .06 * front, ring);
        const opacity = (.49 + .34 * z + energy * .32) * mix(1, (.86 + .14 * front) * clamp((1 - Math.abs(point.y)) * 6), ring);
        if (opacity < .01 || dot <= 0) continue;
        ctx.globalAlpha = clamp(opacity);
        ctx.fillStyle = palette[Math.round(tint * 255)];
        ctx.beginPath();
        ctx.arc(x, y, dot, 0, tau);
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
    };
  }, [dots, size, isButton]);

  const Root = onPress ? "button" : "div";
  const text = (typeof label === "object" && label[state]) || labels[state];
  return (
    <Root className={`kalos-voice-orb ${className}`} data-state={state}
      style={{ width: size, ...style }} aria-label={text}
      {...(onPress ? { type: "button" as const, onClick: onPress } : { role: "img" })}>
      <style href={styleHref} precedence="kalos">{styleText}</style>
      <canvas ref={canvas} aria-hidden="true" style={{ color: accent }} />
      {label && <span className="kvo-label" aria-live="polite">
        <span key={state}>{text}{(state === "listening" || state === "thinking") &&
          <span className="kvo-dots" aria-hidden="true"><i /><i /><i /></span>}</span>
      </span>}
    </Root>
  );
}
